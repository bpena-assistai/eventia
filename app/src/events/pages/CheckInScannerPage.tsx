import { useParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export default function CheckInScannerPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  // Redirigir a la página unificada de entrada
  useEffect(() => {
    if (eventId) {
      navigate(`/event/${eventId}/entry?tab=qr`, { replace: true });
    }
  }, [eventId, navigate]);

  return null;
}
