import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { EDIT_AUTHOR } from '../queries'

const BirthYearForm = ({ authors, setError }) => {
  const [name, setName] = useState('')
  const [born, setBorn] = useState('')

  // the returned author has an id, so Apollo updates the cached author by itself
  const [editAuthor] = useMutation(EDIT_AUTHOR, {
    onError: (error) => setError(error.message, 'error'),
  })

  const submit = (event) => {
    event.preventDefault()
    // nothing is picked yet, so the first author in the list is meant
    const authorName = name || authors[0].name
    editAuthor({ variables: { name: authorName, setBornTo: Number(born) } })
    setBorn('')
  }

  return (
    <div>
      <h3>Set birthyear</h3>
      <form onSubmit={submit}>
        <div>
          <label>
            name
            <select
              name="name"
              value={name}
              onChange={({ target }) => setName(target.value)}
            >
              {authors.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div>
          <label>
            born
            <input
              type="number"
              value={born}
              onChange={({ target }) => setBorn(target.value)}
            />
          </label>
        </div>
        <button type="submit">update author</button>
      </form>
    </div>
  )
}

export default BirthYearForm
