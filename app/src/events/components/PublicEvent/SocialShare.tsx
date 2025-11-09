/**
 * Componente para compartir evento en redes sociales
 */

import { Button } from '../../../components/ui/button';
import { Facebook, Twitter, Linkedin, Link2, Share2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface SocialShareProps {
  eventName: string;
  eventUrl: string;
  eventDescription?: string;
}

export function SocialShare({ eventName, eventUrl, eventDescription }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  const shareText = eventDescription || `¡No te pierdas ${eventName}!`;

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(eventUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`,
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setCopied(true);
      toast.success('Enlace copiado al portapapeles');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Error al copiar el enlace');
    }
  };

  const handleNativeShare = async () => {
    if ('share' in navigator && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: eventName,
          text: shareText,
          url: eventUrl,
        });
      } catch (error) {
        // Usuario canceló o error
      }
    }
  };

  const hasNativeShare = typeof navigator !== 'undefined' && 'share' in navigator && typeof navigator.share === 'function';

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <span className='text-sm font-medium text-muted-foreground mr-2'>Compartir:</span>
      
      {hasNativeShare && (
        <Button
          variant='outline'
          size='sm'
          onClick={handleNativeShare}
          className='gap-2'
        >
          <Share2 className='h-4 w-4' />
          Compartir
        </Button>
      )}

      <Button
        variant='outline'
        size='sm'
        onClick={() => window.open(shareLinks.facebook, '_blank', 'width=600,height=400')}
        className='gap-2'
      >
        <Facebook className='h-4 w-4' />
        Facebook
      </Button>

      <Button
        variant='outline'
        size='sm'
        onClick={() => window.open(shareLinks.twitter, '_blank', 'width=600,height=400')}
        className='gap-2'
      >
        <Twitter className='h-4 w-4' />
        Twitter
      </Button>

      <Button
        variant='outline'
        size='sm'
        onClick={() => window.open(shareLinks.linkedin, '_blank', 'width=600,height=400')}
        className='gap-2'
      >
        <Linkedin className='h-4 w-4' />
        LinkedIn
      </Button>

      <Button
        variant='outline'
        size='sm'
        onClick={handleCopyLink}
        className='gap-2'
      >
        <Link2 className='h-4 w-4' />
        {copied ? 'Copiado!' : 'Copiar Enlace'}
      </Button>
    </div>
  );
}

