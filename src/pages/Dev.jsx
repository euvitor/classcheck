import Button from "../components/ui/Button"
import { useTheme } from "../contexts/ThemeContext"

export default function Dev() {
    const { isDarkMode, toggleTheme } = useTheme()

    return (

        <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen dark:text-slate-200">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Componentes em desenvolvimento</h1>

                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                    {isDarkMode ? '☀️' : '🌙'}
                </button>
            </div>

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