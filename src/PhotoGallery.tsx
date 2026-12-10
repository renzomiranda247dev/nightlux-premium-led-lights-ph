import { useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const photos = [
  { id: 1, width: 206, alt: 'Two NIGHTLUX boxes in front of an illuminated Honda' },
  { id: 2, width: 900, alt: 'Cardboard shipping box with a fragile label' },
  { id: 3, width: 900, alt: 'NIGHTLUX box on the grille of a car with its hood open' },
  { id: 4, width: 900, alt: 'Hands holding a NIGHTLUX S2 box' },
  { id: 5, width: 680, alt: 'NIGHTLUX S1 box in front of a white Toyota' },
  { id: 6, width: 763, alt: 'NIGHTLUX S1 box beside a headlight at night' },
  { id: 7, width: 900, alt: 'NIGHTLUX S3 box in front of a red car' },
  { id: 8, width: 900, alt: 'NIGHTLUX S1 box in front of a silver car with its hood open' },
  { id: 9, width: 900, alt: 'Stacked NIGHTLUX boxes beneath white headlights and yellow fog lights' },
  { id: 10, width: 902, alt: 'Person holding a NIGHTLUX box beside a silver vehicle' },
];

export function PhotoGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<typeof photos[number] | null>(null);

  useLayoutEffect(() => {
    if (active) dialog.current?.showModal();
  }, [active]);

  return <section id="photos" className="section wrap" aria-labelledby="photos-title">
    <h2 id="photos-title">PHOTO GALLERY.</h2>
    <ul className="photo-grid">
      {photos.map(photo => <li key={photo.id}>
        <button className="gallery-photo" aria-label={`View photo: ${photo.alt}`} onClick={() => setActive(photo)}>
          <img src={`/media/gallery/${photo.id}.webp`} width={photo.width} height={photo.id === 1 ? 206 : 1200}
            alt={photo.alt} loading="lazy" />
        </button>
      </li>)}
    </ul>
    <dialog ref={dialog} className="photo-dialog" aria-label="Photo viewer" onClose={() => setActive(null)}>
      <button className="icon-button close" aria-label="Close photo" onClick={() => dialog.current?.close()}><X /></button>
      {active && <img src={`/media/gallery/${active.id}.webp`} alt={active.alt} />}
    </dialog>
  </section>;
}
