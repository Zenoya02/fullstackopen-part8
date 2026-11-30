import { useState } from 'react'
import { useApolloClient, useSubscription } from '@apollo/client/react'
import Authors from './components/Authors'
import Books from './components/Books'
import LoginForm from './components/LoginForm'
import NewBook from './components/NewBook'
import Notify from './components/Notify'
import Recommend from './components/Recommend'
import { BOOK_ADDED } from './queries'
import { addBookToCache } from './utils/apolloCache'

const App = () => {
  const [page, setPage] = useState('authors')
  const [token, setToken] = useState(localStorage.getItem('library-user-token'))
  const [message, setMessage] = useState(null)
  const client = useApolloClient()

  const notify = (text, type = 'info') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 5000)
  }

  // books added by anyone show up right away
  useSubscription(BOOK_ADDED, {
    onData: ({ data }) => {
      const addedBook = data.data.bookAdded
      window.alert(`a new book was added: ${addedBook.title} by ${addedBook.author.name}`)
      addBookToCache(client.cache, addedBook)
    },
  })

  const login = (newToken) => {
    setToken(newToken)
    localStorage.setItem('library-user-token', newToken)
    setPage('authors')
  }

  const logout = () => {
    setToken(null)
    localStorage.removeItem('library-user-token')
    client.resetStore()
    setPage('authors')
  }

  return (
    <div>
      <div>
        <button onClick={() => setPage('authors')}>authors</button>
        <button onClick={() => setPage('books')}>books</button>
        {token ? (
          <>
            <button onClick={() => setPage('add')}>add book</button>
            <button onClick={() => setPage('recommend')}>recommend</button>
            <button onClick={logout}>logout</button>
          </>
        ) : (
          <button onClick={() => setPage('login')}>login</button>
        )}
      </div>

      <Notify message={message} />

      <Authors show={page === 'authors'} loggedIn={Boolean(token)} setError={notify} />

      <Books show={page === 'books'} />

      <NewBook show={page === 'add'} notify={notify} />

      <Recommend show={page === 'recommend'} />

      <LoginForm show={page === 'login'} onLogin={login} setError={notify} />
    </div>
  )
}

export default App
