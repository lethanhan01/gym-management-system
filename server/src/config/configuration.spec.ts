import { validateConfig } from './configuration'

const lineConfigBaseEnv = {
  DATABASE_URL:
    'postgresql://postgres.ref:secret@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
  JWT_SECRET: 'test-secret',
}

describe('validateConfig LINE messaging', () => {
  it('rejects LINE Mock in production', () => {
    expect(() =>
      validateConfig({
        ...lineConfigBaseEnv,
        NODE_ENV: 'production',
        DB_CONNECTION_MODE: 'supavisor-session',
        LINE_MOCK_ENABLED: 'true',
      })
    ).toThrow('LINE_MOCK_ENABLED: must be false in production')
  })

  it('allows local LINE Mock without real messaging credentials', () => {
    expect(
      validateConfig({ ...lineConfigBaseEnv, LINE_MOCK_ENABLED: 'true' }).LINE_MOCK_ENABLED
    ).toBe('true')
  })

  it('defaults LINE_MESSAGE_LOCALE to vi', () => {
    const config = validateConfig({
      ...lineConfigBaseEnv,
      DB_CONNECTION_MODE: 'supavisor-session',
      DATABASE_URL:
        'postgresql://postgres.ref:secret@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
    })

    expect(config.LINE_MESSAGE_LOCALE).toBe('vi')
  })

  it('accepts Japanese LINE message locale', () => {
    const config = validateConfig({
      ...lineConfigBaseEnv,
      DB_CONNECTION_MODE: 'supavisor-session',
      DATABASE_URL:
        'postgresql://postgres.ref:secret@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
      LINE_MESSAGE_LOCALE: 'ja',
    })

    expect(config.LINE_MESSAGE_LOCALE).toBe('ja')
  })

  it('rejects unsupported LINE message locales', () => {
    expect(() => validateConfig({ ...lineConfigBaseEnv, LINE_MESSAGE_LOCALE: 'en' })).toThrow(
      /LINE_MESSAGE_LOCALE/
    )
  })

  it('defaults NUTRITION_MEAL_REMINDER_ENABLED to true and validates boolean string', () => {
    expect(validateConfig({ ...lineConfigBaseEnv }).NUTRITION_MEAL_REMINDER_ENABLED).toBe('true')
    expect(
      validateConfig({ ...lineConfigBaseEnv, NUTRITION_MEAL_REMINDER_ENABLED: 'false' })
        .NUTRITION_MEAL_REMINDER_ENABLED
    ).toBe('false')
    expect(() =>
      validateConfig({ ...lineConfigBaseEnv, NUTRITION_MEAL_REMINDER_ENABLED: 'yes' })
    ).toThrow(/NUTRITION_MEAL_REMINDER_ENABLED/)
  })

  it('requires LINE messaging credentials and LIFF URL when messaging is enabled', () => {
    expect(() => validateConfig({ ...lineConfigBaseEnv, LINE_MESSAGING_ENABLED: 'true' })).toThrow(
      /LINE_CHANNEL_ACCESS_TOKEN[\s\S]*LINE_CHANNEL_SECRET[\s\S]*LINE_LIFF_URL/
    )
  })

  it('accepts the canonical LINE LIFF URL when messaging is enabled', () => {
    const config = validateConfig({
      ...lineConfigBaseEnv,
      DB_CONNECTION_MODE: 'supavisor-session',
      DATABASE_URL:
        'postgresql://postgres.ref:secret@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
      LINE_MESSAGING_ENABLED: 'true',
      LINE_CHANNEL_ACCESS_TOKEN: 'token',
      LINE_CHANNEL_SECRET: 'secret',
      LINE_LIFF_URL: ' https://liff.line.me/test-liff ',
    })

    expect(config.LINE_LIFF_URL).toBe('https://liff.line.me/test-liff')
  })

  it('rejects LINE Developers Console URLs as LINE_LIFF_URL', () => {
    expect(() =>
      validateConfig({
        ...lineConfigBaseEnv,
        LINE_MESSAGING_ENABLED: 'true',
        LINE_CHANNEL_ACCESS_TOKEN: 'token',
        LINE_CHANNEL_SECRET: 'secret',
        LINE_LIFF_URL: 'https://developers.line.biz/console/channel/1/liff/1-test',
      })
    ).toThrow(/must not be a LINE Developers Console URL/)
  })

  it.each([
    ['non-LIFF host', 'https://gym.example.com/liff'],
    ['insecure LIFF URL', 'http://liff.line.me/test-liff'],
    ['missing LIFF ID', 'https://liff.line.me/'],
    ['placeholder LIFF ID', 'https://liff.line.me/<LIFF_ID>'],
    ['space in LIFF ID', 'https://liff.line.me/test%20liff'],
    ['query string', 'https://liff.line.me/test-liff?x=1'],
    ['hash fragment', 'https://liff.line.me/test-liff#callback'],
    ['extra path segment', 'https://liff.line.me/test-liff/callback'],
  ])('rejects %s as LINE_LIFF_URL', (_name, LINE_LIFF_URL) => {
    expect(() =>
      validateConfig({
        ...lineConfigBaseEnv,
        LINE_MESSAGING_ENABLED: 'true',
        LINE_CHANNEL_ACCESS_TOKEN: 'token',
        LINE_CHANNEL_SECRET: 'secret',
        LINE_LIFF_URL,
      })
    ).toThrow(/LINE_LIFF_URL=https:\/\/liff\.line\.me\/<LIFF_ID>/)
  })
})

const validUrl =
  'postgresql://postgres.ref:secret@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api'

describe('validateConfig database connection', () => {
  const base = () => ({
    NODE_ENV: 'development',
    JWT_SECRET: 'test-secret',
    DATABASE_URL: validUrl,
  })

  it('uses Supavisor session mode by default outside production', () => {
    expect(validateConfig(base()).DB_CONNECTION_MODE).toBe('supavisor-session')
  })

  it('accepts a valid direct persistent URL', () => {
    const config = validateConfig({
      ...base(),
      DB_CONNECTION_MODE: 'direct',
      DATABASE_URL:
        'postgresql://postgres:secret@db.project-ref.supabase.co:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
    })

    expect(config.DB_CONNECTION_MODE).toBe('direct')
  })

  it('rejects transaction pooler URLs and pgbouncer mode', () => {
    expect(() =>
      validateConfig({
        ...base(),
        DATABASE_URL: validUrl
          .replace(':5432', ':6543')
          .replace('application_name', 'pgbouncer=true&application_name'),
      })
    ).toThrow('use the Supavisor Session pooler URL')
  })

  it('requires an explicit mode in production', () => {
    expect(() => validateConfig({ ...base(), NODE_ENV: 'production' })).toThrow(
      'DB_CONNECTION_MODE'
    )
  })

  it('accepts a valid VPS direct URL with custom domain name', () => {
    const config = validateConfig({
      ...base(),
      DB_CONNECTION_MODE: 'direct',
      DATABASE_URL:
        'postgresql://gym_admin:vps_secret@db.mygymvps.com:5432/gym_db?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
    })

    expect(config.DB_CONNECTION_MODE).toBe('direct')
    expect(config.DATABASE_URL).toContain('db.mygymvps.com')
  })

  it('accepts a valid VPS direct URL with IPv4 address and custom port', () => {
    const config = validateConfig({
      ...base(),
      DB_CONNECTION_MODE: 'direct',
      DATABASE_URL:
        'postgresql://postgres:secret123@103.123.45.67:5433/backup_db?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
    })

    expect(config.DB_CONNECTION_MODE).toBe('direct')
    expect(config.DATABASE_URL).toContain('103.123.45.67:5433')
  })

  it('accepts a valid VPS direct URL with sslmode=disable (VPN / internal network)', () => {
    const config = validateConfig({
      ...base(),
      DB_CONNECTION_MODE: 'direct',
      DATABASE_URL:
        'postgresql://rogym:secret@10.66.66.1:5432/rogym?sslmode=disable&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
    })

    expect(config.DB_CONNECTION_MODE).toBe('direct')
    expect(config.DATABASE_URL).toContain('sslmode=disable')
  })

  it('accepts a valid VPS direct URL with sslmode=prefer', () => {
    const config = validateConfig({
      ...base(),
      DB_CONNECTION_MODE: 'direct',
      DATABASE_URL:
        'postgresql://rogym:secret@10.66.66.1:5432/rogym?sslmode=prefer&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
    })

    expect(config.DB_CONNECTION_MODE).toBe('direct')
    expect(config.DATABASE_URL).toContain('sslmode=prefer')
  })

  it('rejects invalid sslmode in direct mode', () => {
    expect(() =>
      validateConfig({
        ...base(),
        DB_CONNECTION_MODE: 'direct',
        DATABASE_URL:
          'postgresql://rogym:secret@10.66.66.1:5432/rogym?sslmode=invalid&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
      })
    ).toThrow('sslmode must be require, prefer, or disable for direct mode')
  })

  it('rejects sslmode=disable in supavisor-session mode', () => {
    expect(() =>
      validateConfig({
        ...base(),
        DB_CONNECTION_MODE: 'supavisor-session',
        DATABASE_URL: validUrl.replace('sslmode=require', 'sslmode=disable'),
      })
    ).toThrow('sslmode=require is required')
  })

  it('rejects pooler hostname when DB_CONNECTION_MODE is direct', () => {
    expect(() =>
      validateConfig({
        ...base(),
        DB_CONNECTION_MODE: 'direct',
        DATABASE_URL: validUrl,
      })
    ).toThrow('does not match DB_CONNECTION_MODE=direct')
  })

  it('rejects transaction pooler port 6543 in direct mode', () => {
    expect(() =>
      validateConfig({
        ...base(),
        DB_CONNECTION_MODE: 'direct',
        DATABASE_URL:
          'postgresql://postgres:secret@db.example.com:6543/gym?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
      })
    ).toThrow('persistent connections must not use the :6543 transaction pooler')
  })

  it('rejects port 0 as invalid port number', () => {
    expect(() =>
      validateConfig({
        ...base(),
        DB_CONNECTION_MODE: 'direct',
        DATABASE_URL:
          'postgresql://postgres:secret@db.example.com:0/gym?sslmode=require&connection_limit=5&connect_timeout=15&pool_timeout=15&application_name=gym-api',
      })
    ).toThrow('port must be a valid port number')
  })

  it.each(['connect_timeout', 'pool_timeout'] as const)(
    'rejects missing %s in DATABASE_URL',
    (param) => {
      const url = new URL(validUrl)
      url.searchParams.delete(param)
      expect(() =>
        validateConfig({
          ...base(),
          DATABASE_URL: url.toString(),
        })
      ).toThrow(`DATABASE_URL: ${param} must be an integer between 1 and 120 seconds`)
    }
  )

  it.each([
    ['connect_timeout', '0'],
    ['connect_timeout', '-5'],
    ['connect_timeout', '121'],
    ['connect_timeout', '15.5'],
    ['connect_timeout', 'abc'],
    ['connect_timeout', '15 '],
    ['connect_timeout', '1e1'],
    ['pool_timeout', '0'],
    ['pool_timeout', '-1'],
    ['pool_timeout', '121'],
    ['pool_timeout', '10.5'],
    ['pool_timeout', 'xyz'],
    ['pool_timeout', ' 15'],
    ['pool_timeout', '2e1'],
  ] as const)('rejects invalid %s=%s in DATABASE_URL', (param, value) => {
    const url = new URL(validUrl)
    url.searchParams.set(param, value)
    expect(() =>
      validateConfig({
        ...base(),
        DATABASE_URL: url.toString(),
      })
    ).toThrow(`DATABASE_URL: ${param} must be an integer between 1 and 120 seconds`)
  })

  it.each([
    ['1', '1'],
    ['120', '120'],
  ])('accepts boundary timeout values connect_timeout=%s pool_timeout=%s', (connectTimeout, poolTimeout) => {
    const url = new URL(validUrl)
    url.searchParams.set('connect_timeout', connectTimeout)
    url.searchParams.set('pool_timeout', poolTimeout)
    expect(validateConfig({ ...base(), DATABASE_URL: url.toString() }).DATABASE_URL).toContain(
      `connect_timeout=${connectTimeout}`
    )
  })
})

describe('validateConfig ExerciseDB sync', () => {
  it('requires a RapidAPI key only when the sync is enabled', () => {
    expect(() => validateConfig({ ...lineConfigBaseEnv, EXERCISEDB_SYNC_ENABLED: 'true' })).toThrow(
      'EXERCISEDB_API_KEY'
    )
    expect(validateConfig(lineConfigBaseEnv).EXERCISEDB_SYNC_ENABLED).toBe('false')
  })

  it('accepts a configured RapidAPI sync without provider URL overrides', () => {
    expect(
      validateConfig({
        ...lineConfigBaseEnv,
        EXERCISEDB_SYNC_ENABLED: 'true',
        EXERCISEDB_API_KEY: 'rapid-key',
      }).EXERCISEDB_API_KEY
    ).toBe('rapid-key')
  })

  it('keeps the ExerciseDB scheduler disabled unless explicitly enabled', () => {
    expect(validateConfig(lineConfigBaseEnv).EXERCISEDB_SCHEDULER_ENABLED).toBe('false')
    expect(() =>
      validateConfig({ ...lineConfigBaseEnv, EXERCISEDB_SCHEDULER_ENABLED: 'true' })
    ).toThrow('requires EXERCISEDB_SYNC_ENABLED')
  })
})
