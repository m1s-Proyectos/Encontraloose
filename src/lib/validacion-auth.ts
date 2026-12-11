const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type ErroresRegistro = Partial<{
  nombre: string
  apellido: string
  email: string
  password: string
  confirmacion: string
}>

export type ErroresIngreso = Partial<{
  email: string
  password: string
}>

export function validarNombre(valor: string, etiqueta: 'nombre' | 'apellido'): string | null {
  const texto = valor.trim()
  if (texto.length < 1) {
    return etiqueta === 'nombre' ? 'Escribe tu nombre.' : 'Escribe tu apellido.'
  }
  if (texto.length > 80) {
    return etiqueta === 'nombre'
      ? 'El nombre admite hasta 80 caracteres.'
      : 'El apellido admite hasta 80 caracteres.'
  }
  return null
}

export function validarCorreo(valor: string): string | null {
  const correo = valor.trim().toLowerCase()
  if (!correo) return 'Escribe tu correo electrónico.'
  if (!correoValido.test(correo)) return 'Escribe un correo electrónico válido.'
  return null
}

export type ErroresContrasena = Partial<{
  password: string
  confirmacion: string
}>

export function validarNuevaContrasena(password: string, confirmacion: string): ErroresContrasena {
  const errores: ErroresContrasena = {}
  if (!password) errores.password = 'Escribe una contraseña.'
  else if (password.length < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres.'
  if (confirmacion !== password) {
    errores.confirmacion = 'La confirmación no coincide con la contraseña.'
  }
  return errores
}

export function validarRegistro(input: {
  nombre: string
  apellido: string
  email: string
  password: string
  confirmacion: string
}): ErroresRegistro {
  const errores: ErroresRegistro = {}
  const nombre = validarNombre(input.nombre, 'nombre')
  const apellido = validarNombre(input.apellido, 'apellido')
  const email = validarCorreo(input.email)
  if (nombre) errores.nombre = nombre
  if (apellido) errores.apellido = apellido
  if (email) errores.email = email
  Object.assign(errores, validarNuevaContrasena(input.password, input.confirmacion))
  return errores
}

export function validarIngreso(email: string, password: string): ErroresIngreso {
  const errores: ErroresIngreso = {}
  const correo = validarCorreo(email)
  if (correo) errores.email = correo
  if (!password) errores.password = 'Escribe tu contraseña.'
  return errores
}

export function mensajeAuth(message: string): string {
  const texto = message.toLowerCase()
  if (texto.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (texto.includes('email not confirmed')) {
    return 'Confirma tu correo antes de iniciar sesión.'
  }
  if (texto.includes('user already registered') || texto.includes('already been registered')) {
    return 'Ese correo ya tiene una cuenta. Inicia sesión.'
  }
  if (texto.includes('nombre y apellido')) return 'El registro requiere nombre y apellido.'
  if (texto.includes('should be different') || texto.includes('same password')) {
    return 'Elige una contraseña distinta a la actual.'
  }
  if (texto.includes('password')) return 'La contraseña no cumple los requisitos.'
  if (texto.includes('invalid email') || texto.includes('unable to validate email')) {
    return 'Escribe un correo electrónico válido.'
  }
  if (texto.includes('rate limit') || texto.includes('too many')) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
  }
  if (texto.includes('signup is disabled')) return 'El registro está desactivado en este momento.'
  return 'No pudimos completar la operación. Inténtalo de nuevo.'
}
