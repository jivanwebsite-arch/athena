import type { Block } from '../content/articles'

/**
 * Renders the block-array article body.
 * Deliberately static — the reading experience must stay calm.
 */
export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="post__body">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'p':
            return <p key={i}>{block.text}</p>
          case 'h2':
            return <h2 key={i}>{block.text}</h2>
          case 'quote':
            return <blockquote key={i}>{block.text}</blockquote>
          case 'image':
            return (
              <figure key={i}>
                <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
                {block.caption ? <figcaption>{block.caption}</figcaption> : null}
              </figure>
            )
        }
      })}
    </div>
  )
}
