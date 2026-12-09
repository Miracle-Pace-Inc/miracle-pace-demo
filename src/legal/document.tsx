import { Fragment, type ReactNode } from 'react'

export function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) {
      index += 1
      continue
    }

    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push(<hr key={`rule-${index}`} className="my-6 border-border" />)
      index += 1
      continue
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const contentNode = renderInlineMarkdown(heading[2])
      const className =
        level === 1
          ? 'mb-4 text-2xl font-bold'
          : level === 2
            ? 'mt-6 mb-3 text-xl font-semibold'
            : 'mt-5 mb-2 text-lg font-semibold'
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3'
      blocks.push(
        <Tag key={`heading-${index}`} className={className}>
          {contentNode}
        </Tag>,
      )
      index += 1
      continue
    }

    if (listItem(line)) {
      const list = renderList(lines, index)
      blocks.push(<Fragment key={`list-${index}`}>{list.node}</Fragment>)
      index = list.next
      continue
    }

    const paragraph: string[] = []
    while (index < lines.length && lines[index].trim()) {
      if (
        /^(#{1,3})\s+(.+)$/.test(lines[index]) ||
        listItem(lines[index]) ||
        /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(lines[index])
      ) {
        break
      }

      paragraph.push(lines[index])
      index += 1
    }

    blocks.push(
      <p key={`paragraph-${index}`} className="mb-4">
        {paragraph.map((text, lineIndex) => (
          <Fragment key={lineIndex}>
            {renderInlineMarkdown(text.replace(/\\$/, '').trimEnd())}
            {lineIndex < paragraph.length - 1 ? (
              / {2}$|\\$/.test(text) ? (
                <br />
              ) : (
                ' '
              )
            ) : null}
          </Fragment>
        ))}
      </p>,
    )
  }

  return <>{blocks}</>
}

function listItem(line: string) {
  const match = /^(\s*)([-*]|\d+\.)\s+(.+)$/.exec(line)
  return match
    ? { indent: match[1].length, ordered: /\d/.test(match[2]), text: match[3] }
    : null
}

function renderList(
  lines: string[],
  start: number,
): { node: ReactNode; next: number } {
  const first = listItem(lines[start])!
  const items: ReactNode[] = []
  let index = start
  while (index < lines.length) {
    const item = listItem(lines[index])
    if (!item || item.indent !== first.indent || item.ordered !== first.ordered)
      break
    const key = index
    index += 1
    const children: ReactNode[] = [renderInlineMarkdown(item.text)]
    while (index < lines.length) {
      const nextItem = listItem(lines[index])
      if (!nextItem || nextItem.indent <= first.indent) break
      const nested = renderList(lines, index)
      children.push(<Fragment key={`nested-${index}`}>{nested.node}</Fragment>)
      index = nested.next
    }

    items.push(<li key={key}>{children}</li>)
  }

  const List = first.ordered ? 'ol' : 'ul'
  return {
    node: (
      <List
        className={
          first.ordered ? 'mb-4 list-decimal pl-6' : 'mb-4 list-disc pl-6'
        }
      >
        {items}
      </List>
    ),
    next: index,
  }
}

function renderInlineMarkdown(value: string) {
  const parts = value.split(
    /(\[[^\]\n]+\]\((?:https?:\/\/|mailto:)[^()\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g,
  )

  return parts.map((part, index) => {
    const link = /^\[([^\]]+)\]\((https?:\/\/[^()\s]+|mailto:[^()\s]+)\)$/.exec(
      part,
    )
    if (link) {
      return (
        <a
          key={index}
          href={link[2]}
          className="break-all text-(--mp-primary) underline underline-offset-2"
        >
          {link[1]}
        </a>
      )
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index}>{part.slice(1, -1)}</em>
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="rounded bg-muted px-1 py-0.5 text-sm">
          {part.slice(1, -1)}
        </code>
      )
    }

    return <Fragment key={index}>{part}</Fragment>
  })
}
