export default function Footer() {
  return (
    <footer className='border-t border-border py-12 px-4'>
      <div className='container mx-auto'>
        <div className='flex flex-col md:flex-row justify-between items-center gap-4'>
          <div className='flex items-center gap-2'>
            <div className='h-6 w-6 bg-gradient-primary rounded-lg flex items-center justify-center'>
              <span className='text-white font-bold text-sm'>E</span>
            </div>
            <span className='font-semibold'>Eventia</span>
          </div>
          <p className='text-sm text-muted-foreground'>© 2024 Eventia. Todos los derechos reservados.</p>
          <div className='flex gap-6 text-sm text-muted-foreground'>
            <a href='#' className='hover:text-foreground transition-colors'>
              Términos
            </a>
            <a href='#' className='hover:text-foreground transition-colors'>
              Privacidad
            </a>
            <a href='#' className='hover:text-foreground transition-colors'>
              Contacto
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
