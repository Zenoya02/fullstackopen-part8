import { useQuery } from '@apollo/client/react'
import { ALL_BOOKS, ME } from '../queries'
import BookTable from './BookTable'

const Recommend = ({ show }) => {
  // the user is only fetched when the view is opened, so it is never an
  // old answer from the time before logging in
  const meResult = useQuery(ME, { skip: !show })
  const favoriteGenre = meResult.data?.me?.favoriteGenre

  const booksResult = useQuery(ALL_BOOKS, {
    variables: { genre: favoriteGenre },
    skip: !favoriteGenre,
  })

  if (!show) {
    return null
  }

  if (meResult.loading || booksResult.loading || !booksResult.data) {
    return <div>loading...</div>
  }

  return (
    <div>
      <h2>recommendations</h2>
      <p>
        books in your favorite genre <strong>{favoriteGenre}</strong>
      </p>
      <BookTable books={booksResult.data.allBooks} />
    </div>
  )
}

export default Recommend
