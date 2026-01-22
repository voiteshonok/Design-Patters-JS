import { LibraryFacade } from './LibraryFacade';
import { EBook } from './EBook';
import { PaperBook } from './PaperBook';

function main() {
  console.log('=== Система управления библиотекой ===\n');

  // Создаем фасад библиотеки
  const library = new LibraryFacade();

  // Добавляем книги в библиотеку
  console.log('--- Добавление книг ---');
  const ebook1 = new EBook('Джордж Оруэлл', '1984', 1949, 'PDF', 7);
  const paperBook1 = new PaperBook('Лев Толстой', 'Война и мир', 1869, 8);
  const ebook2 = new EBook('Рэй Брэдбери', '451 градус по Фаренгейту', 1953, 'EPUB', 9);

  library.addBook('book-001', ebook1);
  library.addBook('book-002', paperBook1);
  library.addBook('book-003', ebook2);

  console.log('\n--- Информация о книгах ---');
  library.getBookInfo('book-001');
  console.log();
  library.getBookInfo('book-002');
  console.log();
  library.getBookInfo('book-003');

  // PROTOTYPE
  console.log('\n--- Демонстрация Prototype (клонирование) ---');
  const ebook1Clone = ebook1.clone();
  console.log(`Оригинал: ${ebook1.title}, качество: ${ebook1.quality}`);
  console.log(`Клон: ${ebook1Clone.title}, качество: ${ebook1Clone.quality}`);
  console.log(`Это разные объекты: ${ebook1 !== ebook1Clone}`);

  const paperBook1Clone = paperBook1.clone();
  console.log(`\nОригинал: ${paperBook1.title}, состояние обложки: ${paperBook1.coverCondition}`);
  console.log(`Клон: ${paperBook1Clone.title}, состояние обложки: ${paperBook1Clone.coverCondition}`);

  library.addBook('book-004', ebook1Clone);

  // FACADE
  console.log('\n--- Демонстрация Facade (выдача и возврат книг) ---');
  library.borrowBook('book-001', 'Иван Иванов');
  library.borrowBook('book-002', 'Мария Петрова');
  library.borrowBook('book-001', 'Петр Сидоров');

  console.log('\n--- Информация о книге после выдачи ---');
  library.getBookInfo('book-001');

  library.returnBook('book-001', 'Иван Иванов');
  console.log('\n--- Информация о книге после возврата ---');
  library.getBookInfo('book-001');

  // VISITOR
  console.log('\n--- Демонстрация Visitor (улучшение книг) ---');
  console.log('До улучшения:');
  library.getBookInfo('book-001');
  library.getBookInfo('book-002');

  library.improveBook('book-001');
  library.improveBook('book-002');

  console.log('\nПосле улучшения:');
  library.getBookInfo('book-001');
  library.getBookInfo('book-002');
}

main();

