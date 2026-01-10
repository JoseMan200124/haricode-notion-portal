export function Footer() {
  return (
    <footer className="border-t border-white/10 mt-16">
      <div className="container-page py-10 text-sm text-white/60 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>© {new Date().getFullYear()} Haricode. Todos los derechos reservados.</div>
        <div className="flex gap-4">
          <span className="hover:text-white/90 cursor-default">Privacidad</span>
          <span className="hover:text-white/90 cursor-default">Contacto</span>
        </div>
      </div>
    </footer>
  );
}
