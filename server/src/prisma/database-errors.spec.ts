import { Prisma } from '@prisma/client'
import {
  databaseErrorCode,
  isConnectionPoolTimeout,
  isTransientDatabaseError,
} from './database-errors'

describe('database error classification', () => {
  it.each(['P1001', 'P1002', 'P1008', 'P1017', 'P2024', 'ENGINE_NOT_CONNECTED'])(
    'classifies %s as transient',
    (code) => {
      if (code === 'ENGINE_NOT_CONNECTED') {
        const error = new Error('Engine is not yet connected.')
        expect(databaseErrorCode(error)).toBe('ENGINE_NOT_CONNECTED')
        expect(isTransientDatabaseError(error)).toBe(true)
        return
      }
      const error = new Prisma.PrismaClientKnownRequestError('database failure', {
        code,
        clientVersion: 'test',
      })

      expect(databaseErrorCode(error)).toBe(code)
      expect(isTransientDatabaseError(error)).toBe(true)
    }
  )

  it('classifies a TCP reset as transient without exposing its message', () => {
    expect(isTransientDatabaseError(new Error('read ECONNRESET from database'))).toBe(true)
  })

  it('classifies engine not connected as transient', () => {
    expect(isTransientDatabaseError(new Error('Engine is not yet connected.'))).toBe(true)
  })

  describe('isConnectionPoolTimeout', () => {
    it('returns true for Prisma P2024 even with a generic message', () => {
      const error = new Prisma.PrismaClientKnownRequestError('database failure', {
        code: 'P2024',
        clientVersion: 'test',
      })

      expect(isConnectionPoolTimeout(error)).toBe(true)
    })

    it('returns true for connection pool timeout error messages', () => {
      expect(
        isConnectionPoolTimeout(
          new Error('Timed out fetching a new connection from the connection pool')
        )
      ).toBe(true)
    })

    it.each([
      ['P1001', new Prisma.PrismaClientKnownRequestError('unreachable', { code: 'P1001', clientVersion: 'test' })],
      ['P1017', new Prisma.PrismaClientKnownRequestError('closed', { code: 'P1017', clientVersion: 'test' })],
      ['ECONNRESET', new Error('read ECONNRESET from database')],
      ['ENGINE_NOT_CONNECTED', new Error('Engine is not yet connected.')],
    ])('returns false for non-pool transient error %s', (_label, error) => {
      expect(isConnectionPoolTimeout(error)).toBe(false)
    })
  })
})
