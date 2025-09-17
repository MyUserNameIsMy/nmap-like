import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateAdminProfileDto,
  UpdateAdminProfileDto,
} from '@/modules/admin/dto/admin.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(private readonly prismaService: PrismaService) {}

  async seedDatabase() {
    this.logger.log('Starting database seeding for investigative scenario...');

    await this.prismaService.$transaction(async (tx) => {
      this.logger.log('Clearing existing data using TRUNCATE...');
      // This command efficiently clears all data and resets ID sequences.
      // The table names (`Category`, `Entity`, `_EntityTree`) are derived from your Prisma schema.
      await tx.$executeRawUnsafe(
        'TRUNCATE TABLE "Category", "Entity", "_EntityTree" RESTART IDENTITY CASCADE;',
      );
      this.logger.log('Data cleared.');

      // 1. Create Categories
      // These categories define the types of entities in our investigation.
      this.logger.log('Creating categories...');
      const catPerson = await tx.category.create({ data: { name: 'Человек' } });
      const catPhoneNumber = await tx.category.create({
        data: { name: 'Телефонный номер' },
      });
      const catSocialProfile = await tx.category.create({
        data: { name: 'Профиль в соцсети' },
      });
      const catCryptoWallet = await tx.category.create({
        data: { name: 'Криптокошелек' },
      });
      const catBankAccount = await tx.category.create({
        data: { name: 'Банковский счет' },
      });
      const catDarknetMarket = await tx.category.create({
        data: { name: 'Даркнет-площадка' },
      });
      const catIllicitSubstance = await tx.category.create({
        data: { name: 'Запрещенное вещество' },
      });
      const catVehicle = await tx.category.create({
        data: { name: 'Транспортное средство' },
      });
      const catLocation = await tx.category.create({
        data: { name: 'Местоположение' },
      });
      const catCaseFile = await tx.category.create({
        data: { name: 'Уголовное дело' },
      });
      const catWeapon = await tx.category.create({ data: { name: 'Оружие' } });
      const catCommunication = await tx.category.create({
        data: { name: 'Переписка' },
      });

      this.logger.log('Categories created.');

      // 2. Create Entities and their Relationships
      // We'll build a web of connections around a central figure.
      this.logger.log('Creating entities and linking them...');

      // --- Central Figure and their Assets ---
      const vladislavMir = await tx.entity.create({
        data: {
          name: 'Владислав Мир',
          details:
            'Основной фигурант, предполагаемый организатор сети по сбыту наркотиков. Возраст: 28 лет.',
          logs: 'Объект добавлен в систему 10.09.2025. Источник: оперативная информация.',
          link: '/persons/id101',
          categoryId: catPerson.id,
        },
      });

      const phoneVladislav = await tx.entity.create({
        data: {
          link: '',
          name: '+7 (999) 123-45-67',
          details:
            'Основной номер, зарегистрирован на подставное лицо. Активно используется в Telegram.',
          logs: 'Номер получен в ходе оперативных мероприятий.',
          categoryId: catPhoneNumber.id,
          parents: { connect: { id: vladislavMir.id } }, // Linked to Vladislav
        },
      });

      const vkProfileVladislav = await tx.entity.create({
        data: {
          name: 'VK ID: v.mir_official',
          details:
            'Публичный профиль ВКонтакте. Используется для создания "чистого" образа.',
          logs: 'Профиль обнаружен через анализ социальных связей.',
          link: 'https://vk.com/v.mir_official',
          categoryId: catSocialProfile.id,
          parents: { connect: { id: vladislavMir.id } }, // Linked to Vladislav
        },
      });

      const cryptoWalletBTC = await tx.entity.create({
        data: {
          name: 'BTC Wallet: 3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
          details:
            'Основной кошелек для приема платежей за товар. Зафиксированы транзакции на крупные суммы.',
          logs: 'Адрес кошелька был найден в переписке на даркнет-площадке.',
          link: 'https://www.blockchain.com/btc/address/3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
          categoryId: catCryptoWallet.id,
          parents: { connect: { id: vladislavMir.id } }, // Linked to Vladislav
        },
      });

      // --- Accomplice and their Assets ---
      const elenaVolkova = await tx.entity.create({
        data: {
          name: 'Елена Волкова',
          details:
            'Сообщница, предположительно отвечает за логистику и "закладки".',
          logs: 'Личность установлена по показаниям свидетелей.',
          link: '/persons/id102',
          categoryId: catPerson.id,
          parents: { connect: { id: vladislavMir.id } }, // Linked to Vladislav as an accomplice
        },
      });

      const phoneElena = await tx.entity.create({
        data: {
          link: '',
          name: '+7 (995) 987-65-43',
          details:
            'Рабочий номер Елены. Использовался для координации с "кладменами".',
          logs: 'Номер был получен в результате прослушивания телефона Владислава.',
          categoryId: catPhoneNumber.id,
          parents: { connect: { id: elenaVolkova.id } }, // Linked to Elena
        },
      });

      const vehicleFord = await tx.entity.create({
        data: {
          link: '',
          name: 'Ford Transit (гос. номер А456ВС 777)',
          details:
            'Белый фургон, используется для перевозки крупных партий товара.',
          logs: 'Автомобиль был замечен у склада, арендованного на подставное лицо.',
          categoryId: catVehicle.id,
          parents: { connect: { id: elenaVolkova.id } }, // Linked to Elena
        },
      });

      const bankAccountSber = await tx.entity.create({
        data: {
          link: '',
          name: 'Счет в СберБанк: 40817810100001234567',
          details:
            'Счет используется для обналичивания средств, полученных от продажи криптовалюты.',
          logs: 'Данные получены по официальному запросу в банк.',
          categoryId: catBankAccount.id,
          parents: { connect: { id: elenaVolkova.id } }, // Linked to Elena
        },
      });

      // --- Infrastructure and Operations ---
      const darknetMarketplace = await tx.entity.create({
        data: {
          name: 'Hydra 2.0 (зеркало)',
          details:
            'Даркнет-площадка, где размещались объявления о продаже веществ.',
          logs: 'Ссылка на магазин была найдена на тематическом форуме.',
          link: 'http://hydraruzxpnew4af.onion/market/1337', // Example .onion link
          categoryId: catDarknetMarket.id,
        },
      });

      const telegramChannel = await tx.entity.create({
        data: {
          name: 'Telegram-канал "Тихая Гавань"',
          details:
            'Закрытый канал для оптовых покупателей. Публиковались прайс-листы и новости магазина.',
          logs: 'Доступ к каналу получен через внедренного сотрудника.',
          link: 'https://t.me/tihaia_gavan_private',
          categoryId: catCommunication.id,
          // Linked to the operator and the marketplace it serves
          parents: {
            connect: [{ id: vladislavMir.id }, { id: darknetMarketplace.id }],
          },
        },
      });

      const illicitSubstanceMephedrone = await tx.entity.create({
        data: {
          link: '',
          name: 'Партия мефедрона (5 кг)',
          details: 'Крупная партия товара, изъятая со склада.',
          logs: 'Обнаружена в ходе обыска на складе по адресу: ул. Промышленная, д.5.',
          categoryId: catIllicitSubstance.id,
          // Linked to the vehicle used for transport and the marketplace
          parents: {
            connect: [{ id: vehicleFord.id }, { id: darknetMarketplace.id }],
          },
        },
      });

      const locationWarehouse = await tx.entity.create({
        data: {
          name: 'Склад на ул. Промышленная, д.5',
          details:
            'Арендованный склад, использовался для хранения и фасовки наркотиков.',
          logs: 'Местоположение установлено в ходе наружного наблюдения за Еленой Волковой.',
          link: 'https://yandex.ru/maps/-/CDUf5a1B',
          categoryId: catLocation.id,
          // Linked to people and items found there
          parents: {
            connect: [
              { id: elenaVolkova.id },
              { id: illicitSubstanceMephedrone.id },
            ],
          },
        },
      });

      const weaponPM = await tx.entity.create({
        data: {
          link: '',
          name: 'Пистолет Макарова (ПМ) с глушителем',
          details:
            'Незарегистрированное оружие, найденное в личном автомобиле Владислава.',
          logs: 'Обнаружен при обыске автомобиля Владислава Мира.',
          categoryId: catWeapon.id,
          parents: { connect: { id: vladislavMir.id } },
        },
      });

      // --- Customers / Minor Figures ---
      const ivanPetrov = await tx.entity.create({
        data: {
          link: '',
          name: 'Иван Петров',
          details:
            'Мелкооптовый покупатель. Задержан при получении "закладки". Дал признательные показания.',
          logs: 'Задержан 15.09.2025.',
          categoryId: catPerson.id,
          parents: { connect: { id: telegramChannel.id } }, // Was a member of the Telegram channel
        },
      });

      const cryptoWalletIvan = await tx.entity.create({
        data: {
          link: '',
          name: 'LTC Wallet: MVoS38e3YV3ax3pwxK4mLsLVg3t4Qf4Dka',
          details:
            'Кошелек Litecoin, с которого была совершена оплата за последнюю партию товара.',
          logs: 'Данные кошелька получены из телефона задержанного Ивана Петрова.',
          categoryId: catCryptoWallet.id,
          // Linked to Ivan (owner) and the main BTC wallet (recipient)
          parents: {
            connect: [{ id: ivanPetrov.id }, { id: cryptoWalletBTC.id }],
          },
        },
      });

      const locationDeadDrop = await tx.entity.create({
        data: {
          link: '',
          name: 'Закладка в парке "Сокольники"',
          details:
            'Тайник с товаром для Ивана Петрова. Координаты: 55.801361, 37.678833',
          logs: 'Место закладки было указано в сообщении от оператора магазина.',
          categoryId: catLocation.id,
          // Linked to the substance, the courier, and the recipient
          parents: {
            connect: [
              { id: illicitSubstanceMephedrone.id },
              { id: elenaVolkova.id },
              { id: ivanPetrov.id },
            ],
          },
        },
      });

      // --- More entities for density ---
      const anotheBuyer = await tx.entity.create({
        data: {
          link: '',
          logs: '',
          name: 'Сергей Иванов',
          details: 'Еще один установленный покупатель.',
          categoryId: catPerson.id,
          parents: { connect: { id: telegramChannel.id } },
        },
      });
      const anotherPhone = await tx.entity.create({
        data: {
          link: '',
          logs: '',
          name: '+7 (916) 555-88-99',
          details:
            'Дополнительный номер, использовался для регистрации аккаунтов.',
          categoryId: catPhoneNumber.id,
          parents: { connect: { id: vladislavMir.id } },
        },
      });
      const forumAccount = await tx.entity.create({
        data: {
          link: '',
          logs: '',
          name: 'User "NarcoBaron" on Legalizer',
          details: 'Аккаунт для рекламы магазина на теневых форумах.',
          categoryId: catSocialProfile.id,
          parents: {
            connect: [{ id: vladislavMir.id }, { id: darknetMarketplace.id }],
          },
        },
      });
      const moneyExchange = await tx.entity.create({
        data: {
          link: '',
          logs: '',
          name: 'Обменник "BestChange"',
          details: 'Сервис, через который выводилась криптовалюта.',
          categoryId: catDarknetMarket.id,
          parents: {
            connect: [{ id: cryptoWalletBTC.id }, { id: bankAccountSber.id }],
          },
        },
      });

      // --- The Overarching Case File ---
      // This entity links all key pieces of the investigation together.
      const caseFile777 = await tx.entity.create({
        data: {
          link: '',
          name: 'Уголовное дело №777-НС',
          details:
            'Дело по факту организации преступного сообщества с целью сбыта наркотических средств в особо крупном размере.',
          logs: 'Дело возбуждено 01.09.2025.',
          categoryId: catCaseFile.id,
          parents: {
            connect: [
              { id: vladislavMir.id },
              { id: elenaVolkova.id },
              { id: ivanPetrov.id },
              { id: darknetMarketplace.id },
              { id: illicitSubstanceMephedrone.id },
              { id: locationWarehouse.id },
              { id: weaponPM.id },
            ],
          },
        },
      });

      this.logger.log('Entities created and relationships established.');
    });

    this.logger.log('Database seeding finished successfully.');
    return {
      message: 'Database seeded successfully with investigative scenario data.',
    };
  }

  async createProfile(dto: CreateAdminProfileDto) {
    try {
      if (dto.password !== dto.confirm_password) {
        throw new BadRequestException('Passwords do not match');
      }
      const adminProfile = await this.prismaService.admin.create({
        data: {
          firstName: dto.first_name,
          lastName: dto.last_name,
          photoUrl: dto.photo_url,
          passwordHash: await bcrypt.hash(dto.password, 10),
          email: dto.email,
        },
      });
      return {
        success: true,
        message: 'Admin profile created successfully',
        data: adminProfile,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new BadRequestException('Admin already exists');
      }

      if (!(err instanceof Error)) {
        throw new InternalServerErrorException(
          'An unknown error occurred while creating admin profile',
        );
      }

      throw new InternalServerErrorException(
        `Failed to create admin profile: ${err.message}`,
      );
    }
  }

  async getProfile(id: string) {
    try {
      const adminProfile = await this.prismaService.admin.findFirst({
        where: { id: id },
      });

      if (!adminProfile) {
        throw new NotFoundException(`Admin with ID ${id} not found`);
      }
      const { passwordHash, ...result } = adminProfile;
      return {
        success: true,
        message: 'Admin profile retrieved successfully',
        data: result,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError ||
        err instanceof NotFoundException
      ) {
        throw new BadRequestException(err.message);
      }

      throw new BadRequestException(err);
    }
  }

  async updateProfile(id: string, dto: UpdateAdminProfileDto) {
    try {
      if (dto?.confirm_password && dto.confirm_password !== dto.password) {
        throw new BadRequestException('Passwords do not match');
      }

      const updatedUserProfile = await this.prismaService.admin.update({
        where: { id: id },
        data: {
          firstName: dto.first_name,
          lastName: dto.last_name,
          photoUrl: dto.photo_url,
          ...(dto?.confirm_password
            ? { passwordHash: await bcrypt.hash(dto.confirm_password, 10) }
            : {}),
        },
      });

      return {
        success: true,
        message: 'User profile updated successfully',
        data: updatedUserProfile,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError &&
        err.code === 'P2025'
      ) {
        throw new NotFoundException(`User with Telegram ID ${id} not found`);
      }

      throw new InternalServerErrorException(
        `Failed to update user profile: ${err}`,
      );
    }
  }
}
