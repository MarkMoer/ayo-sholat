import { Component } from "react";

/**
 * Mencatat error saat render dan menampilkan pesan yang mudah dibaca
 * pengguna, bukan layar putih kosong.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    // Ganti dengan layanan pelaporan error kalau ada.
    console.error(error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    const { error } = this.state;
    const { children } = this.props;

    if (!error) return children;

    return (
      <div className="min-h-screen bg-ink-50 dark:bg-ink-800 flex items-center justify-center px-4">
        <div
          className="max-w-md w-full rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-6 text-center"
          role="alert"
        >
          <h1 className="text-xl font-medium text-red-700 dark:text-red-300 mb-2">
            Maaf, terjadi kesalahan tak terduga.
          </h1>
          <p className="text-sm text-red-600 dark:text-red-400 mb-4">
            Coba muat ulang halaman ini. Jika masalah berlanjut, laporkan ke pengembang.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="px-4 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            Muat ulang
          </button>
        </div>
      </div>
    );
  }
}
