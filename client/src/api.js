// Тонкая обёртка над fetch. Кидает объект ошибки { code, message_uz, message_ru }.
async function req(method, url, body) {
  const opts = { method, headers: {}, credentials: 'same-origin' }
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  const res = await fetch(url, opts)
  let data = {}
  try {
    data = await res.json()
  } catch {
    /* пустой ответ */
  }
  if (!res.ok) {
    throw data.error || { code: 'ERR', message_uz: 'Xatolik', message_ru: 'Ошибка' }
  }
  return data
}

export const api = {
  get: (u) => req('GET', u),
  post: (u, b) => req('POST', u, b),
  del: (u) => req('DELETE', u)
}
