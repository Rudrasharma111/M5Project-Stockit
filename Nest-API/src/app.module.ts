import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { RestockOrdersModule } from './restock-orders/restock-orders.module';
import { StockLedgerModule } from './stock-ledger/stock-ledger.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const isProd = configService.get<string>('NODE_ENV') === 'production';
        const syncEnabled = !isProd && configService.get<string>('DB_SYNC') === 'true';

        return {
          type: 'postgres',
          url: configService.get<string>('DATABASE_URL'),
          autoLoadEntities: true,
          synchronize: syncEnabled,
          migrationsRun: false,
        };
      },
    }),
    AuthModule,
    StockLedgerModule,
    RestockOrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}