const { GraphQLError } = require('graphql')
const { PubSub } = require('graphql-subscriptions')
const jwt = require('jsonwebtoken')
const Author = require('./models/author')
const Book = require('./models/book')
const User = require('./models/user')

const pubsub = new PubSub()

const notAuthenticated = () =>
  new GraphQLError('not authenticated', {
    extensions: { code: 'UNAUTHENTICATED' },
  })

// turns a mongoose error (validation, duplicate key) into a GraphQL error
const savingFailed = (message, args, error) =>
  new GraphQLError(`${message}: ${error.message}`, {
    extensions: {
      code: 'BAD_USER_INPUT',
      invalidArgs: args,
      error,
    },
  })

const resolvers = {
  Query: {
    bookCount: async () => Book.countDocuments({}),
    authorCount: async () => Author.countDocuments({}),
    allBooks: async (root, args) => {
      const filter = {}

      if (args.author) {
        const author = await Author.findOne({ name: args.author })
        if (!author) {
          return []
        }
        filter.author = author._id
      }

      if (args.genre) {
        // matches the books whose genres array contains the genre
        filter.genres = args.genre
      }

      return Book.find(filter).populate('author')
    },
    allAuthors: async () => {
      const authors = await Author.find({})

      // count the books of every author with one query, instead of one
      // query per author in the bookCount resolver (the n+1 problem)
      const counts = await Book.aggregate([
        { $group: { _id: '$author', count: { $sum: 1 } } },
      ])

      return authors.map((author) => {
        const found = counts.find((c) => author._id.equals(c._id))
        return {
          name: author.name,
          born: author.born,
          id: author._id.toString(),
          bookCount: found ? found.count : 0,
        }
      })
    },
    me: (root, args, context) => context.currentUser,
  },
  Author: {
    bookCount: async (root) => {
      // allAuthors already counted the books
      if (root.bookCount !== undefined) {
        return root.bookCount
      }
      return Book.countDocuments({ author: root._id })
    },
  },
  Mutation: {
    addBook: async (root, args, context) => {
      if (!context.currentUser) {
        throw notAuthenticated()
      }

      let author = await Author.findOne({ name: args.author })
      const isNewAuthor = !author
      if (isNewAuthor) {
        author = new Author({ name: args.author })
      }

      const book = new Book({
        title: args.title,
        published: args.published,
        genres: args.genres,
        author: author._id,
      })

      try {
        // validate the book first so that no author is saved for a bad book
        await book.validate()
        if (isNewAuthor) {
          await author.save()
        }
        await book.save()
      } catch (error) {
        throw savingFailed('Saving book failed', args, error)
      }

      await book.populate('author')
      pubsub.publish('BOOK_ADDED', { bookAdded: book })

      return book
    },
    editAuthor: async (root, args, context) => {
      if (!context.currentUser) {
        throw notAuthenticated()
      }

      const author = await Author.findOne({ name: args.name })
      if (!author) {
        return null
      }

      author.born = args.setBornTo
      try {
        await author.save()
      } catch (error) {
        throw savingFailed('Saving birth year failed', args.name, error)
      }

      return author
    },
    createUser: async (root, args) => {
      const user = new User({
        username: args.username,
        favoriteGenre: args.favoriteGenre,
      })

      try {
        return await user.save()
      } catch (error) {
        throw savingFailed('Creating the user failed', args.username, error)
      }
    },
    login: async (root, args) => {
      const user = await User.findOne({ username: args.username })

      // every user has the same hardcoded password, like in the material
      if (!user || args.password !== 'secret') {
        throw new GraphQLError('wrong credentials', {
          extensions: { code: 'BAD_USER_INPUT' },
        })
      }

      const userForToken = {
        username: user.username,
        id: user._id,
      }

      return { value: jwt.sign(userForToken, process.env.JWT_SECRET) }
    },
    _resetDatabase: async () => {
      if (process.env.NODE_ENV !== 'test') {
        throw new GraphQLError('_resetDatabase is only available in test mode')
      }
      await Author.deleteMany({})
      await Book.deleteMany({})
      await User.deleteMany({})
      return true
    },
  },
  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterableIterator('BOOK_ADDED'),
    },
  },
}

module.exports = resolvers
