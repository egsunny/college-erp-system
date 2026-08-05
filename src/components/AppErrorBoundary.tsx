import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };
  private readonly appChildren: ReactNode;

  constructor(props: Props) {
    super(props);
    this.appChildren = props.children;
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen grid place-items-center bg-slate-100 p-6 text-slate-900">
          <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-xl">
            <h1 className="text-xl font-bold">Unable to load the portal</h1>
            <p className="mt-2 text-sm text-slate-600">Please refresh the page. If the problem continues, restart the development server.</p>
            <button onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Refresh portal</button>
          </section>
        </main>
      );
    }

    return this.appChildren;
  }
}
