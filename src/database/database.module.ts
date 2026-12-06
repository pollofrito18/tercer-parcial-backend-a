import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const port = Number(configService.get<string>('DB_PORT') ?? 3306);
        const ssl = configService.get<string>('DB_SSL') === 'true';

        if (!Number.isInteger(port) || port < 1 || port > 65535) {
          throw new Error('DB_PORT debe ser un numero entero entre 1 y 65535');
        }

        let sslOptions: { ca: string } | undefined;
        if (ssl) {
          const ca = Buffer.from(
            configService.getOrThrow<string>('DB_SSL_CA'),
            'base64',
          )
            .toString('base64')
            .match(/.{1,64}/g)
            ?.join('\n');

          if (!ca) {
            throw new Error('DB_SSL_CA debe contener un certificado CA en Base64');
          }

          sslOptions = {
            ca: `-----BEGIN CERTIFICATE-----\n${ca}\n-----END CERTIFICATE-----\n`,
          };
        }

        return {
          type: 'mysql',
          host: configService.get<string>('DB_HOST', 'localhost'),
          port,
          username: configService.get<string>('DB_USERNAME', 'root'),
          password: configService.get<string>('DB_PASSWORD', ''),
          database: configService.get<string>('DB_NAME', 'parcial_eventos_db'),
          ssl: sslOptions,
          autoLoadEntities: true,
          synchronize: configService.get<string>('DB_SYNC') === 'true',
          logging: configService.get<string>('DB_LOGGING') === 'true',
        };
      },
    }),
  ],
})
export class DatabaseModule {}
