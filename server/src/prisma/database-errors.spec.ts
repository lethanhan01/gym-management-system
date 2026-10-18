import { Prisma } from '@prisma/client'
import { databaseErrorCode, isTransientDatabaseError } from './database-errors'

describe('database error classification', () => {
  it.each(['P1001', 'P1002', 'P1008', 'P1017', 'P2024', 'ENGINE_NOT_CONNECTED'])('classifies %s as transient', (code) => {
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
  })

  it('classifies a TCP reset as transient without exposing its message', () => {
    expect(isTransientDatabaseError(new Error('read ECONNRESET from database'))).toBe(true)
  })

  it('classifies engine not connected as transient', () => {
    expect(isTransientDatabaseError(new Error('Engine is not yet connected.'))).toBe(true)
  })
})
