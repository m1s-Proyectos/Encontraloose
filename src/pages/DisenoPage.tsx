import { Alert, Badge, Button, Card, EmptyState, Input, Logo, Select, Spinner, Textarea } from '../components/ui/index.ts'

const colores = [
  ['Petróleo', '#0B2825', 'bg-petroleo'],
  ['Principal', '#0D9488', 'bg-principal'],
  ['Turquesa', '#2DD4BF', 'bg-turquesa'],
  ['Fondo', '#F8FAFC', 'bg-fondo'],
  ['Blanco', '#FFFFFF', 'bg-blanco'],
  ['Texto', '#0F172A', 'bg-tinta'],
  ['Secundario', '#64748B', 'bg-secundario'],
  ['Enlace', '#115E59', 'bg-enlace'],
] as const

export default function DisenoPage() {
  return (
    <main className="min-h-svh bg-fondo px-6 py-10 font-ui text-tinta">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-12">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-semibold tracking-wide text-enlace">Sistema de diseño</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">Encontraloose</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-secundario">
              Encuentra lo que perdiste. Devuelve lo que encontraste.
            </p>
          </div>
          <Logo />
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <Card title="Logotipo horizontal">
            <div className="rounded-xl bg-fondo p-6">
              <Logo className="h-12" />
            </div>
          </Card>
          <Card title="Variante para fondo oscuro">
            <div className="rounded-xl bg-petroleo p-6">
              <Logo tema="oscuro" className="h-12" />
            </div>
          </Card>
          <Card title="Isotipo">
            <div className="flex items-center gap-6 rounded-xl bg-fondo p-6">
              <Logo variante="isotipo" />
              <Logo variante="isotipo" tema="oscuro" className="rounded-2xl bg-petroleo p-3" />
            </div>
          </Card>
          <Card title="Eslogan">
            <p className="text-lg leading-relaxed text-tinta">Encuentra lo que perdiste. Devuelve lo que encontraste.</p>
            <p className="mt-2 text-sm text-secundario">El pin localiza, el hueco busca y el punto marca lo recuperado.</p>
          </Card>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Color</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {colores.map(([nombre, hex, fondo]) => (
              <li key={nombre} className="overflow-hidden rounded-2xl bg-blanco shadow-suave ring-1 ring-petroleo/10">
                <div className={`h-16 ${fondo} ring-1 ring-petroleo/10`} />
                <p className="px-3 py-2 text-sm font-medium">{nombre}</p>
                <p className="px-3 pb-3 text-xs text-secundario">{hex}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Tipografía</h2>
          <div className="mt-4 space-y-3 rounded-2xl bg-blanco p-6 shadow-suave ring-1 ring-petroleo/10">
            <p className="text-4xl font-semibold tracking-tight">Título</p>
            <p className="text-2xl font-semibold tracking-tight">Subtítulo</p>
            <p className="max-w-2xl text-base leading-relaxed">
              Párrafo para explicar una acción con calma y sin adornos innecesarios.
            </p>
            <p className="text-sm font-medium">Etiqueta</p>
            <p className="text-sm text-secundario">Texto secundario</p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Botones</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button>Principal</Button>
            <Button variant="secondary">Secundario</Button>
            <Button variant="ghost">Fantasma</Button>
            <Button variant="danger">Peligro</Button>
            <Button loading>Guardando</Button>
            <Button disabled>Desactivado</Button>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card title="Formulario">
            <form className="space-y-5">
              <Input label="Nombre" name="nombre" placeholder="Tu nombre" autoComplete="given-name" />
              <Input label="Correo" name="correo" type="email" error="Escribe un correo válido." defaultValue="correo" />
              <Textarea label="Mensaje" name="mensaje" hint="Un texto breve de ejemplo." />
              <Select label="Lugar" name="lugar" defaultValue="universidad">
                <option value="universidad">Universidad</option>
                <option value="centro">Centro comercial</option>
                <option value="evento">Evento</option>
              </Select>
              <Button type="button">Enviar ejemplo</Button>
            </form>
          </Card>
          <div className="space-y-4">
            <Card title="Estados">
              <div className="flex flex-wrap gap-2">
                <Badge>Neutro</Badge>
                <Badge tone="success">Éxito</Badge>
                <Badge tone="warning">Advertencia</Badge>
                <Badge tone="error">Error</Badge>
                <Badge tone="info">Información</Badge>
              </div>
              <div className="mt-4">
                <Spinner label="Cargando ejemplo" />
              </div>
            </Card>
            <Alert tone="success" title="Cambio guardado">
              Confirmación de una acción terminada.
            </Alert>
            <Alert tone="warning" title="Revisa este dato">
              Aún falta completar un campo.
            </Alert>
            <Alert tone="error" title="No se pudo guardar">
              Inténtalo otra vez.
            </Alert>
            <Alert tone="info" title="Información">
              Este aviso no representa una publicación.
            </Alert>
          </div>
        </section>

        <EmptyState
          title="Nada que mostrar"
          description="Ejemplo del estado vacío. No corresponde a un objeto perdido ni a una publicación."
          action={<Button variant="secondary">Acción de ejemplo</Button>}
        />
      </div>
    </main>
  )
}
