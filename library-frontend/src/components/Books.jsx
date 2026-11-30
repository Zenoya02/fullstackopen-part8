import { useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { ALL_BOOKS } from '../queries'
import BookTable from './BookTable'

const Books = ({ show }) => {
  const [genre, setGenre] = useState(null)

  // all books are needed for the list of genres
  const allResult = useQuery(ALL_BOOKS, { variables: { genre: null } })
  // the filtering by genre is done by the server
  const result = useQuery(ALL_BOOKS, { variables: { genre } })

  if (!show) {
    return null
  }

  if (allResult.loading || result.loading) {
    return <div>loading...</div>
  }

  const genres = [...new Set(allResult.data.allBooks.flatMap((b) => b.genres))]

  return (
    <div>
      <h2>books</h2>
      {genre && (
        <p>
          in genre <strong>{genre}</strong>
        </p>
      )}

      <BookTable books={result.data.allBooks} />

      <div>
        {genres.map((g) => (
          <button key={g} onClick={() => setGenre(g)}>
            {g}
          </button>
        ))}
        <button onClick={() => setGenre(null)}>all genres</button>
      </div>
    </div>
  )
}

export default Books
