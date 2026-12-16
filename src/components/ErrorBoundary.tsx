import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; resetKey?: string }
type State = { error: Error | null }

/** Pantalla azul de 1997: aísla fallos de una ventana sin tumbar el resto del sistema. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="m-4 bg-[#0000aa] p-4 font-lcd text-lg text-white">
        <p className="mb-2 inline-block bg-white px-2 text-[#0000aa]">DAFT-LAB OS</p>
        <p>A fatal exception has occurred in this window.</p>
        <p className="opacity-70">{this.state.error.message}</p>
        <button type="button" className="mt-3 underline" onClick={() => this.setState({ error: null })}>
          Press any key to continue _
        </button>
      </div>
    )
  }
}
