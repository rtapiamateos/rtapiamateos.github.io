const base = `${import.meta.env.BASE_URL}assets/`

export type SpriteName =
  | 'silver-dj' | 'gold-dj' | 'silver-coding' | 'gold-coding' | 'silver-wave' | 'gold-wave'
  | 'silver-thumbs' | 'gold-thumbs' | 'silver-chip' | 'gold-chip'
  | 'icon-floppy' | 'icon-cassette' | 'icon-crt' | 'icon-eq' | 'icon-cd' | 'icon-chip' | 'icon-jack' | 'icon-headphones'

export type UiAsset =
  | 'badge-dotnet' | 'badge-react' | 'badge-ai' | 'badge-certified' | 'badge-60fps'
  | 'assistant-hello' | 'assistant-ok' | 'assistant-ai' | 'assistant-talk'
  | 'icon-folder' | 'icon-bat' | 'icon-floppy-kit'

type Props = { name: SpriteName | UiAsset; alt?: string; className?: string; pixel?: boolean }

/** Sprite pixel-art recortado de sprites-duo-90s.png / ui-asset-kit.png (ver scripts/). */
export function Sprite({ name, alt = '', className = '', pixel = true }: Props) {
  const folder = name.startsWith('badge') || name.startsWith('assistant') || name.endsWith('-kit') || name === 'icon-folder' || name === 'icon-bat' ? 'ui' : 'sprites'
  return (
    <img
      src={`${base}${folder}/${name}.png`}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      loading="lazy"
      decoding="async"
      className={`${pixel ? 'pixelated' : ''} select-none ${className}`}
    />
  )
}
