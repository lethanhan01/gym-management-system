import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import express from 'express'
import helmet from 'helmet'
import { AppModule } from './app.module'
import { join } from 'node:path'
import * as fs from 'node:fs'
import { HttpExceptionFilter } from './common/filters/http-exception.filter'
import { setupSwagger } from './common/swagger/swagger'
import { DatabaseRetryInterceptor } from './common/interceptors/database-retry.interceptor'

/**
 * Cho phep JSON.stringify(BigInt) hoat dong (BigInt khong serialize mac dinh).
 * Prisma tra ve BigInt cho cot BIGSERIAL -> chuyen ra string trong response.
 */
;(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function (this: bigint) {
  return this.toString()
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    bufferLogs: true,
  })
  app.enableShutdownHooks()

  const config = app.get(ConfigService)

  app.use('/api/v1/line/webhook', express.raw({ type: 'application/json' }))
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  )
  const stripTrailingSlash = (url: string) => {
    let end = url.length
    while (end > 0 && url[end - 1] === '/') {
      end--
    }
    return url.slice(0, end)
  }

  const clientUrlEnv = config.get<string>('CLIENT_URL') ?? 'http://localhost:5173'
  const allowedOrigins = new Set(
    clientUrlEnv
      .split(',')
      .map((url) => stripTrailingSlash(url.trim()))
      .filter(Boolean)
  )

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (such as mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true)

      const cleanOrigin = stripTrailingSlash(origin.trim())

      const isExplicitlyAllowed = allowedOrigins.has(cleanOrigin)
      const isVercelDeploy =
        cleanOrigin.startsWith('https://') && cleanOrigin.endsWith('.vercel.app')
      const isLocalhost =
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin)

      if (isExplicitlyAllowed || isVercelDeploy || isLocalhost) {
        callback(null, true)
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`))
      }
    },
    credentials: true,
  })

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    })
  )
  app.useGlobalFilters(new HttpExceptionFilter())
  app.useGlobalInterceptors(app.get(DatabaseRetryInterceptor))
  app.setGlobalPrefix('api/v1', {
    exclude: ['/', 'health', 'health/live', 'health/ready'],
  })
  setupSwagger(app)

  const uploadsDir = join(process.cwd(), 'uploads')
  const chatUploadsDir = join(uploadsDir, 'chat')
  const avatarsUploadsDir = join(uploadsDir, 'avatars')
  const newsUploadsDir = join(uploadsDir, 'news')
  if (!fs.existsSync(chatUploadsDir)) {
    fs.mkdirSync(chatUploadsDir, { recursive: true })
  }
  if (!fs.existsSync(avatarsUploadsDir)) {
    fs.mkdirSync(avatarsUploadsDir, { recursive: true })
  }
  if (!fs.existsSync(newsUploadsDir)) {
    fs.mkdirSync(newsUploadsDir, { recursive: true })
  }
  app.useStaticAssets(uploadsDir, { prefix: '/uploads/' })


  const port = config.get<number>('PORT') ?? 3000
  await app.listen(port)
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${port} [${config.get('NODE_ENV')}]`)
}

void bootstrap()
