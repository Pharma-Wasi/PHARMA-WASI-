import { useEffect } from 'react'
import { APP_CONFIG } from '@/config/app.config'

interface DocumentMetaOptions {
  title: string
  description?: string
}

export function useDocumentMeta({ title, description }: DocumentMetaOptions): void {
  useEffect(() => {
    document.title = title.includes(APP_CONFIG.name)
      ? title
      : `${title} | ${APP_CONFIG.name}`

    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'description'
        document.head.appendChild(meta)
      }
      meta.content = description
    }
  }, [title, description])
}
