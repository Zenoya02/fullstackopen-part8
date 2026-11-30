import { ALL_BOOKS } from '../queries'

// adds the book to every cached book list it belongs to: the list of all
// books (genre null) and the lists of each of its genres. A book that is
// already in a list is not added twice.
export const addBookToCache = (cache, bookToAdd) => {
  const genres = [null, ...bookToAdd.genres]

  genres.forEach((genre) => {
    cache.updateQuery(
      { query: ALL_BOOKS, variables: { genre } },
      (data) => {
        // this list has not been fetched yet, it is fetched when needed
        if (!data) {
          return data
        }

        if (data.allBooks.some((book) => book.id === bookToAdd.id)) {
          return data
        }

        return { allBooks: data.allBooks.concat(bookToAdd) }
      },
    )
  })
}
