import Button from "../components/ui/Button"

export default function Dev() {
    return (
        <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen">
            <h1 className="text-3xl font-bold">Componentes em desenvolvimento</h1>

            {/* Seção UI */}
            <section>
                <h2 className=" text-2xl font-bold mb-4">UI Components</h2>

                <div className="grid grid-cols-3 gap-2">
                    <Button size="lg">Primary</Button>
                    <Button variant="secondary" size="lg">Secondary</Button>
                    <Button variant="danger" size="lg">Danger</Button>

                    <Button size="md">Primary</Button>
                    <Button variant="secondary" size="md">Secondary</Button>
                    <Button variant="danger" size="md">Danger</Button>

                    <Button size="sm">Primary</Button>
                    <Button variant="secondary" size="sm">Secondary</Button>
                    <Button variant="danger" size="sm">Danger</Button>

                    <Button disabled={true}>Primary</Button>
                    <Button variant="secondary" disabled={true}>Secondary</Button>
                    <Button variant="danger" disabled={true}>Danger</Button>
                </div>


            </section>

            {/* Seção Forms */}
            <section>
                <h2 className=" text-2xl font-bold mb-4">UI Components</h2>

            </section>
        </div>
    )
}