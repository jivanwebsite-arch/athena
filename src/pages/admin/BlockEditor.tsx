import type { Block } from '../../content/articles'

interface Props {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
  /** Registers a local file and returns its object URL for preview. */
  attachFile: (file: File) => string
}

const LABELS: Record<Block['type'], string> = {
  p: 'Paragraph',
  h2: 'Heading',
  quote: 'Quote',
  image: 'Image',
}

function makeBlock(type: Block['type']): Block {
  if (type === 'image') return { type: 'image', src: '', alt: '' }
  return { type, text: '' }
}

/**
 * Block-by-block body editor: paragraph, heading, quote, image.
 * Reorder, remove, and inline image upload all live here.
 */
export default function BlockEditor({ blocks, onChange, attachFile }: Props) {
  const update = (i: number, patch: Partial<Block>) => {
    onChange(blocks.map((b, idx) => (idx === i ? ({ ...b, ...patch } as Block) : b)))
  }
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= blocks.length) return
    const next = [...blocks]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const remove = (i: number) => onChange(blocks.filter((_, idx) => idx !== i))
  const add = (type: Block['type']) => onChange([...blocks, makeBlock(type)])

  return (
    <div className="blocks">
      {blocks.map((block, i) => (
        <div className={`block block--${block.type}`} key={i}>
          <div className="block__bar">
            <span className="block__type">{LABELS[block.type]}</span>
            <span className="block__tools">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === blocks.length - 1}
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className="is-danger"
                onClick={() => remove(i)}
                disabled={blocks.length === 1}
                aria-label="Remove block"
              >
                ✕
              </button>
            </span>
          </div>

          {block.type === 'image' ? (
            <div className="block__image">
              {block.src ? (
                <div className="block__thumb">
                  <img src={block.src} alt={block.alt || 'preview'} />
                </div>
              ) : (
                <div className="block__thumb block__thumb--empty">no image</div>
              )}
              <div className="block__image-fields">
                <label className="desk-field">
                  <span>Image file</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      update(i, { src: attachFile(file) } as Partial<Block>)
                      e.target.value = ''
                    }}
                  />
                </label>
                <label className="desk-field">
                  <span>Alt text (accessibility)</span>
                  <input
                    type="text"
                    value={block.alt}
                    onChange={(e) => update(i, { alt: e.target.value } as Partial<Block>)}
                    placeholder="Describe the image"
                  />
                </label>
                <label className="desk-field">
                  <span>Caption (optional)</span>
                  <input
                    type="text"
                    value={block.caption ?? ''}
                    onChange={(e) => update(i, { caption: e.target.value } as Partial<Block>)}
                    placeholder="Shown under the figure"
                  />
                </label>
              </div>
            </div>
          ) : (
            <textarea
              className="block__text"
              value={block.text}
              rows={block.type === 'h2' ? 2 : block.type === 'quote' ? 3 : 5}
              placeholder={
                block.type === 'h2'
                  ? 'Section heading'
                  : block.type === 'quote'
                    ? 'Pull quote'
                    : 'Write a paragraph…'
              }
              onChange={(e) => update(i, { text: e.target.value } as Partial<Block>)}
            />
          )}
        </div>
      ))}

      <div className="blocks__add" role="group" aria-label="Add block">
        <span>Add:</span>
        <button type="button" className="btn btn--ghost" onClick={() => add('p')}>
          + Paragraph
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => add('h2')}>
          + Heading
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => add('quote')}>
          + Quote
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => add('image')}>
          + Image
        </button>
      </div>
    </div>
  )
}
