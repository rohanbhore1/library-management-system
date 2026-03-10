import { PrismaClient } from '@prisma/client';

// SQLite doesn't support native enums in Prisma 5.x — genre is stored as a plain
// string. We define the type here to keep the seed self-documenting and type-safe.
type Genre = 'FICTION' | 'NON_FICTION' | 'SCIENCE' | 'TECHNOLOGY' | 'HISTORY' | 'BIOGRAPHY' | 'MYSTERY' | 'FANTASY';

const prisma = new PrismaClient();

// Cover images from Open Library — free, reliable, and ISBN-based.
// Falls back gracefully in the frontend when an ISBN has no cover.
function coverUrl(isbn: string): string {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;
}

// Random int between min and max (inclusive)
function randomCopies(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

interface BookSeed {
  title: string;
  author: string;
  isbn: string;
  genre: Genre;
  description: string;
}

// ─── 200 books — 25 per genre, real titles and real ISBN-13s ──────────────
const books: BookSeed[] = [
  // ── TECHNOLOGY (25) ──────────────────────────────────────────────────────
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    genre: 'TECHNOLOGY',
    description:
      'A handbook of agile software craftsmanship that teaches programmers how to write clean, readable, and maintainable code through practical examples and best practices.',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    isbn: '9780201616224',
    genre: 'TECHNOLOGY',
    description:
      'From journeyman to master, this book helps programmers develop better coding practices, work habits, and a philosophical approach to software development.',
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '9781449373320',
    genre: 'TECHNOLOGY',
    description:
      'A deep dive into the principles behind reliable, scalable, and maintainable data systems, covering databases, distributed systems, and stream processing.',
  },
  {
    title: 'Structure and Interpretation of Computer Programs',
    author: 'Harold Abelson & Gerald Jay Sussman',
    isbn: '9780262510875',
    genre: 'TECHNOLOGY',
    description:
      'The classic MIT textbook that teaches programming as a means of describing computational processes, using Scheme to illustrate fundamental concepts.',
  },
  {
    title: 'The Mythical Man-Month',
    author: 'Frederick P. Brooks Jr.',
    isbn: '9780201835953',
    genre: 'TECHNOLOGY',
    description:
      'Essays on software engineering and project management that remain as relevant today as when first published, including the famous Brooks\'s Law.',
  },
  {
    title: 'Code Complete',
    author: 'Steve McConnell',
    isbn: '9780735619678',
    genre: 'TECHNOLOGY',
    description:
      'A comprehensive guide to software construction, covering everything from design and coding techniques to debugging and testing with practical wisdom.',
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '9780262033848',
    genre: 'TECHNOLOGY',
    description:
      'The definitive reference on algorithms, covering a broad range of techniques and data structures with rigorous mathematical analysis.',
  },
  {
    title: 'You Don\'t Know JS',
    author: 'Kyle Simpson',
    isbn: '9781491950296',
    genre: 'TECHNOLOGY',
    description:
      'A deep dive into the core mechanics of JavaScript, dispelling myths and helping developers truly understand how the language works under the hood.',
  },
  {
    title: 'The Art of Computer Programming',
    author: 'Donald E. Knuth',
    isbn: '9780201896831',
    genre: 'TECHNOLOGY',
    description:
      'The legendary multi-volume work covering fundamental algorithms and the mathematical theory underlying them, considered the bible of computer science.',
  },
  {
    title: 'Refactoring',
    author: 'Martin Fowler',
    isbn: '9780134757599',
    genre: 'TECHNOLOGY',
    description:
      'A guide to improving the design of existing code, with a catalog of refactoring techniques and when to apply them for cleaner, more maintainable software.',
  },
  {
    title: 'Head First Design Patterns',
    author: 'Eric Freeman & Elisabeth Robson',
    isbn: '9780596007126',
    genre: 'TECHNOLOGY',
    description:
      'A brain-friendly guide to design patterns using engaging visuals and real-world examples to make abstract concepts concrete and memorable.',
  },
  {
    title: 'Working Effectively with Legacy Code',
    author: 'Michael Feathers',
    isbn: '9780131177055',
    genre: 'TECHNOLOGY',
    description:
      'Practical strategies for understanding, refactoring, and adding tests to legacy codebases without breaking existing functionality.',
  },
  {
    title: 'Domain-Driven Design',
    author: 'Eric Evans',
    isbn: '9780321125217',
    genre: 'TECHNOLOGY',
    description:
      'A foundational book on aligning software design with business domains, introducing concepts like bounded contexts, aggregates, and ubiquitous language.',
  },
  {
    title: 'The Clean Coder',
    author: 'Robert C. Martin',
    isbn: '9780137081073',
    genre: 'TECHNOLOGY',
    description:
      'A guide to professional software development covering discipline, ethics, and the practices that distinguish true software professionals.',
  },
  {
    title: 'Continuous Delivery',
    author: 'Jez Humble & David Farley',
    isbn: '9780321601919',
    genre: 'TECHNOLOGY',
    description:
      'A guide to building software in a way that allows reliable releases to production at any time, covering pipelines, testing, and deployment automation.',
  },
  {
    title: 'Site Reliability Engineering',
    author: 'Betsy Beyer et al.',
    isbn: '9781491929124',
    genre: 'TECHNOLOGY',
    description:
      'How Google runs its production systems, covering on-call practices, incident management, and the engineering discipline of reliability.',
  },
  {
    title: 'The Phoenix Project',
    author: 'Gene Kim, Kevin Behr & George Spafford',
    isbn: '9781942788294',
    genre: 'TECHNOLOGY',
    description:
      'A novel about IT, DevOps, and helping your business win, illustrating DevOps principles through the story of a struggling IT department.',
  },
  {
    title: 'Accelerate',
    author: 'Nicole Forsgren, Jez Humble & Gene Kim',
    isbn: '9781942788331',
    genre: 'TECHNOLOGY',
    description:
      'Data-backed research on what makes high-performing technology organizations, covering the practices that drive software delivery performance.',
  },
  {
    title: 'JavaScript: The Good Parts',
    author: 'Douglas Crockford',
    isbn: '9780596517748',
    genre: 'TECHNOLOGY',
    description:
      'A slim but influential book extracting the elegant subset of JavaScript and explaining why certain features should be avoided.',
  },
  {
    title: 'Kubernetes in Action',
    author: 'Marko Lukša',
    isbn: '9781617293726',
    genre: 'TECHNOLOGY',
    description:
      'A comprehensive guide to deploying and managing containerized applications in Kubernetes, from basics to advanced production patterns.',
  },
  {
    title: 'Learning Python',
    author: 'Mark Lutz',
    isbn: '9781449355739',
    genre: 'TECHNOLOGY',
    description:
      'A thorough introduction to Python covering the language from the ground up, with practical examples and exercises throughout.',
  },
  {
    title: 'The Linux Command Line',
    author: 'William Shotts',
    isbn: '9781593273897',
    genre: 'TECHNOLOGY',
    description:
      'A complete introduction to the Linux command line, shell scripting, and the Unix philosophy of composing small tools into powerful pipelines.',
  },
  {
    title: 'TCP/IP Illustrated',
    author: 'W. Richard Stevens',
    isbn: '9780201633467',
    genre: 'TECHNOLOGY',
    description:
      'The definitive illustrated guide to the TCP/IP protocol suite, explaining networking concepts with concrete examples and packet traces.',
  },
  {
    title: 'Computer Networks',
    author: 'Andrew S. Tanenbaum',
    isbn: '9780132126953',
    genre: 'TECHNOLOGY',
    description:
      'A comprehensive textbook on computer networking covering all layers of the protocol stack from physical transmission to application protocols.',
  },
  {
    title: 'Cracking the Coding Interview',
    author: 'Gayle Laakmann McDowell',
    isbn: '9780984782857',
    genre: 'TECHNOLOGY',
    description:
      'The essential interview preparation guide with 189 programming problems, solutions, and insights from a former Google engineer and interviewer.',
  },

  // ── FICTION (25) ──────────────────────────────────────────────────────────
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '9780743273565',
    genre: 'FICTION',
    description:
      'A story of wealth, love, and the American Dream in the Jazz Age, following the mysterious Jay Gatsby\'s obsession with the beautiful Daisy Buchanan.',
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    genre: 'FICTION',
    description:
      'A chilling dystopian novel depicting a totalitarian society where Big Brother watches every move and independent thought is a thought crime.',
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '9780061935466',
    genre: 'FICTION',
    description:
      'A powerful story of racial injustice and moral growth in the American South, seen through the eyes of young Scout Finch and her lawyer father Atticus.',
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    isbn: '9780062315007',
    genre: 'FICTION',
    description:
      'An inspiring fable about following your dreams and listening to your heart, following a young shepherd\'s journey across the desert to find treasure.',
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    isbn: '9780441013593',
    genre: 'FICTION',
    description:
      'An epic science fiction saga set on the desert planet Arrakis, exploring themes of politics, religion, ecology, and the hero\'s journey.',
  },
  {
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    isbn: '9780316769174',
    genre: 'FICTION',
    description:
      'Holden Caulfield\'s biting narration of his days wandering New York City after being expelled from prep school, a landmark of coming-of-age literature.',
  },
  {
    title: 'Brave New World',
    author: 'Aldous Huxley',
    isbn: '9780060850524',
    genre: 'FICTION',
    description:
      'A provocative vision of a future society built on pleasure and consumption, where stability is achieved through the elimination of individuality.',
  },
  {
    title: 'Of Mice and Men',
    author: 'John Steinbeck',
    isbn: '9780140177398',
    genre: 'FICTION',
    description:
      'A poignant story of two displaced ranch workers during the Great Depression and their dream of owning a small farm together.',
  },
  {
    title: 'The Lord of the Flies',
    author: 'William Golding',
    isbn: '9780399501487',
    genre: 'FICTION',
    description:
      'A dark allegory about a group of British boys stranded on an uninhabited island whose attempts at self-governance descend into savagery.',
  },
  {
    title: 'One Hundred Years of Solitude',
    author: 'Gabriel García Márquez',
    isbn: '9780060883287',
    genre: 'FICTION',
    description:
      'The multi-generational saga of the Buendía family in the fictional town of Macondo, a landmark of magical realism and Latin American literature.',
  },
  {
    title: 'Crime and Punishment',
    author: 'Fyodor Dostoevsky',
    isbn: '9780143107637',
    genre: 'FICTION',
    description:
      'A psychological thriller following a poverty-stricken student who commits murder and grapples with guilt, morality, and the possibility of redemption.',
  },
  {
    title: 'Anna Karenina',
    author: 'Leo Tolstoy',
    isbn: '9780143035008',
    genre: 'FICTION',
    description:
      'A sweeping novel of love, betrayal, and society in imperial Russia, following the tragic story of Anna Karenina and her passionate affair.',
  },
  {
    title: 'The Old Man and the Sea',
    author: 'Ernest Hemingway',
    isbn: '9780684801223',
    genre: 'FICTION',
    description:
      'A short but powerful novel about an aging Cuban fisherman\'s epic struggle with a giant marlin, exploring themes of perseverance and human dignity.',
  },
  {
    title: 'Fahrenheit 451',
    author: 'Ray Bradbury',
    isbn: '9781451673319',
    genre: 'FICTION',
    description:
      'A dystopian novel about a future American society where books are outlawed and firemen burn any they find, following fireman Guy Montag\'s awakening.',
  },
  {
    title: 'The Hitchhiker\'s Guide to the Galaxy',
    author: 'Douglas Adams',
    isbn: '9780345391803',
    genre: 'FICTION',
    description:
      'A comedic science fiction adventure following Arthur Dent across the galaxy after Earth is demolished for a hyperspace bypass.',
  },
  {
    title: 'Slaughterhouse-Five',
    author: 'Kurt Vonnegut',
    isbn: '9780440180296',
    genre: 'FICTION',
    description:
      'A satirical novel blending science fiction and anti-war sentiment through the experiences of Billy Pilgrim, who becomes "unstuck in time."',
  },
  {
    title: 'The Handmaid\'s Tale',
    author: 'Margaret Atwood',
    isbn: '9780385490818',
    genre: 'FICTION',
    description:
      'A disturbing vision of a theocratic future America where women are reduced to their reproductive function, told through the journal of a handmaid.',
  },
  {
    title: 'Beloved',
    author: 'Toni Morrison',
    isbn: '9781400033416',
    genre: 'FICTION',
    description:
      'A haunting story about the psychological aftermath of slavery, following Sethe who is haunted by the ghost of her deceased daughter.',
  },
  {
    title: 'A Tale of Two Cities',
    author: 'Charles Dickens',
    isbn: '9780141439600',
    genre: 'FICTION',
    description:
      'A historical novel set during the French Revolution, following characters in London and Paris and exploring themes of sacrifice and resurrection.',
  },
  {
    title: 'The Brothers Karamazov',
    author: 'Fyodor Dostoevsky',
    isbn: '9780374528379',
    genre: 'FICTION',
    description:
      'Dostoevsky\'s final novel, a spiritual drama about faith, doubt, and morality, centering on a father\'s murder and his sons\' very different responses.',
  },
  {
    title: 'Wuthering Heights',
    author: 'Emily Brontë',
    isbn: '9780141439556',
    genre: 'FICTION',
    description:
      'A gothic novel of passionate and destructive love set on the Yorkshire moors, following the tumultuous relationship between Heathcliff and Catherine.',
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    isbn: '9780141439518',
    genre: 'FICTION',
    description:
      'A witty and romantic novel of manners following Elizabeth Bennet as she deals with issues of education, marriage, and social class in Regency England.',
  },
  {
    title: 'The Grapes of Wrath',
    author: 'John Steinbeck',
    isbn: '9780143039433',
    genre: 'FICTION',
    description:
      'The Joad family\'s desperate migration from Oklahoma to California during the Great Depression, a story of poverty, dignity, and collective resilience.',
  },
  {
    title: 'Invisible Man',
    author: 'Ralph Ellison',
    isbn: '9780679732761',
    genre: 'FICTION',
    description:
      'A Black man\'s journey through American society where he is rendered invisible by the prejudice of those around him, a landmark of African American literature.',
  },
  {
    title: 'The Sun Also Rises',
    author: 'Ernest Hemingway',
    isbn: '9780743297332',
    genre: 'FICTION',
    description:
      'A story of the Lost Generation following American expatriates in Paris and their trip to Pamplona for the bullfighting festival, exploring aimlessness and disillusionment.',
  },

  // ── SCIENCE (25) ─────────────────────────────────────────────────────────
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    isbn: '9780553380163',
    genre: 'SCIENCE',
    description:
      'Hawking\'s landmark popular science book covering cosmology, black holes, and the nature of time, written for readers with no scientific background.',
  },
  {
    title: 'The Selfish Gene',
    author: 'Richard Dawkins',
    isbn: '9780198788607',
    genre: 'SCIENCE',
    description:
      'A revolutionary view of evolution from the gene\'s perspective, introducing the concept of the meme and arguing that genes, not organisms, are the unit of selection.',
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    isbn: '9780062316097',
    genre: 'SCIENCE',
    description:
      'A bold narrative of humanity\'s creation and evolution, examining how Homo sapiens came to dominate Earth and what that means for our future.',
  },
  {
    title: 'The Gene',
    author: 'Siddhartha Mukherjee',
    isbn: '9781476733500',
    genre: 'SCIENCE',
    description:
      'An intimate history of the gene from Mendel to CRISPR, exploring how genetic science has transformed our understanding of identity, disease, and what it means to be human.',
  },
  {
    title: 'Cosmos',
    author: 'Carl Sagan',
    isbn: '9780345539434',
    genre: 'SCIENCE',
    description:
      'Sagan\'s eloquent exploration of the universe and humanity\'s place in it, covering the history of astronomy, the nature of stars, and the search for extraterrestrial life.',
  },
  {
    title: 'The Origin of Species',
    author: 'Charles Darwin',
    isbn: '9780140432053',
    genre: 'SCIENCE',
    description:
      'Darwin\'s foundational work laying out the theory of evolution by natural selection, one of the most important and influential books in the history of science.',
  },
  {
    title: 'A Short History of Nearly Everything',
    author: 'Bill Bryson',
    isbn: '9780767908184',
    genre: 'SCIENCE',
    description:
      'Bryson\'s entertaining tour of science covering the Big Bang, geology, evolution, and the history of scientific discovery, accessible to any curious reader.',
  },
  {
    title: 'The Double Helix',
    author: 'James D. Watson',
    isbn: '9780743216302',
    genre: 'SCIENCE',
    description:
      'Watson\'s personal account of the discovery of DNA\'s double helix structure, a scientific detective story full of ambition and controversy.',
  },
  {
    title: 'Astrophysics for People in a Hurry',
    author: 'Neil deGrasse Tyson',
    isbn: '9780393609394',
    genre: 'SCIENCE',
    description:
      'A concise tour of the universe\'s greatest mysteries, from dark matter to the Big Bang, written for the intellectually curious non-scientist.',
  },
  {
    title: 'The Elegant Universe',
    author: 'Brian Greene',
    isbn: '9780393058581',
    genre: 'SCIENCE',
    description:
      'Greene\'s accessible explanation of string theory and the quest for a theory of everything that unifies general relativity and quantum mechanics.',
  },
  {
    title: 'Surely You\'re Joking, Mr. Feynman!',
    author: 'Richard P. Feynman',
    isbn: '9780393316049',
    genre: 'SCIENCE',
    description:
      'The witty and irreverent memoirs of Nobel Prize-winning physicist Richard Feynman, filled with adventure, curiosity, and insight into the scientific mind.',
  },
  {
    title: 'The Emperor\'s New Mind',
    author: 'Roger Penrose',
    isbn: '9780198784920',
    genre: 'SCIENCE',
    description:
      'Penrose\'s controversial argument that human consciousness cannot be modeled by a conventional computer, drawing on physics, mathematics, and philosophy.',
  },
  {
    title: 'What Is Life?',
    author: 'Erwin Schrödinger',
    isbn: '9781107604667',
    genre: 'SCIENCE',
    description:
      'The physicist Schrödinger\'s visionary lectures from 1943 that influenced a generation of biologists and helped lay the groundwork for molecular biology.',
  },
  {
    title: 'The Making of the Atomic Bomb',
    author: 'Richard Rhodes',
    isbn: '9781451677614',
    genre: 'SCIENCE',
    description:
      'A comprehensive account of the Manhattan Project, tracing the development of the atomic bomb from its theoretical foundations to Hiroshima.',
  },
  {
    title: 'Six Easy Pieces',
    author: 'Richard P. Feynman',
    isbn: '9780465025275',
    genre: 'SCIENCE',
    description:
      'Six of Feynman\'s most accessible lectures on physics, covering atoms, basic physics, the relationship of physics to other sciences, and energy.',
  },
  {
    title: 'The Demon-Haunted World',
    author: 'Carl Sagan',
    isbn: '9780345409461',
    genre: 'SCIENCE',
    description:
      'Sagan\'s passionate defense of scientific thinking and skepticism against pseudoscience and superstition, with a "baloney detection kit" for evaluating claims.',
  },
  {
    title: 'Chaos',
    author: 'James Gleick',
    isbn: '9780143113454',
    genre: 'SCIENCE',
    description:
      'The story of scientists and mathematicians who discovered the hidden order in apparently random phenomena, founding the science of chaos theory.',
  },
  {
    title: 'The Structure of Scientific Revolutions',
    author: 'Thomas S. Kuhn',
    isbn: '9780226458120',
    genre: 'SCIENCE',
    description:
      'Kuhn\'s landmark work on how science advances not through steady accumulation but through periodic paradigm shifts, introducing the term "paradigm shift."',
  },
  {
    title: 'Thinking in Systems',
    author: 'Donella H. Meadows',
    isbn: '9781603580557',
    genre: 'SCIENCE',
    description:
      'An introduction to systems thinking and the tools for understanding complex systems, from economies to ecosystems to human behavior.',
  },
  {
    title: 'The Immortal Life of Henrietta Lacks',
    author: 'Rebecca Skloot',
    isbn: '9781400052189',
    genre: 'SCIENCE',
    description:
      'The story of a poor Black woman whose cancer cells were taken without her knowledge in 1951 and became one of the most important tools in medicine.',
  },
  {
    title: 'Gödel, Escher, Bach',
    author: 'Douglas R. Hofstadter',
    isbn: '9780465026562',
    genre: 'SCIENCE',
    description:
      'A Pulitzer Prize-winning exploration of self-reference and meaning in mathematics, music, and art, using the work of Gödel, Escher, and Bach as a framework.',
  },
  {
    title: 'The Righteous Mind',
    author: 'Jonathan Haidt',
    isbn: '9780307455772',
    genre: 'SCIENCE',
    description:
      'A psychologist\'s argument that moral intuitions drive moral reasoning, explaining political and religious polarization through evolutionary psychology.',
  },
  {
    title: 'The Sixth Extinction',
    author: 'Elizabeth Kolbert',
    isbn: '9780805092998',
    genre: 'SCIENCE',
    description:
      'A Pulitzer Prize-winning account of the ongoing mass extinction caused by human activity, combining field reporting with the history of past extinctions.',
  },
  {
    title: 'Behave',
    author: 'Robert M. Sapolsky',
    isbn: '9780143110910',
    genre: 'SCIENCE',
    description:
      'A comprehensive examination of the biological roots of human behavior, from the neuroscience of a violent act to the evolutionary history of morality.',
  },
  {
    title: 'The Innovators',
    author: 'Walter Isaacson',
    isbn: '9781476708706',
    genre: 'SCIENCE',
    description:
      'A history of the digital revolution and the people who created it, from Ada Lovelace to the founders of the internet, celebrating collaborative creativity.',
  },

  // ── HISTORY (25) ─────────────────────────────────────────────────────────
  {
    title: 'Guns, Germs, and Steel',
    author: 'Jared Diamond',
    isbn: '9780393317558',
    genre: 'HISTORY',
    description:
      'Diamond\'s Pulitzer Prize-winning explanation of why some civilizations came to dominate others, focusing on environmental and geographical factors rather than racial ones.',
  },
  {
    title: 'The Silk Roads',
    author: 'Peter Frankopan',
    isbn: '9781101912379',
    genre: 'HISTORY',
    description:
      'A new history of the world through the perspective of Central Asia, arguing that the heart of civilization has always lain in the East, not the West.',
  },
  {
    title: 'SPQR',
    author: 'Mary Beard',
    isbn: '9781631492228',
    genre: 'HISTORY',
    description:
      'A fresh and accessible history of ancient Rome that examines how the Romans thought about themselves and their empire, and why it still matters.',
  },
  {
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    isbn: '9780553296983',
    genre: 'HISTORY',
    description:
      'The diary kept by Anne Frank while hiding with her family from the Nazis in Amsterdam, one of the most moving documents of the Holocaust.',
  },
  {
    title: 'The History of the Ancient World',
    author: 'Susan Wise Bauer',
    isbn: '9780393059748',
    genre: 'HISTORY',
    description:
      'A comprehensive narrative history from the earliest accounts in Sumer and Egypt through the fall of Rome, weaving together stories from cultures worldwide.',
  },
  {
    title: 'The Rise and Fall of the Third Reich',
    author: 'William L. Shirer',
    isbn: '9781451651683',
    genre: 'HISTORY',
    description:
      'The definitive account of Nazi Germany, written by an American journalist who lived in Germany during the 1930s and witnessed the regime firsthand.',
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    isbn: '9780062316110',
    genre: 'HISTORY',
    description:
      'A sweeping history of Homo sapiens from the Stone Age through the twenty-first century, examining how biology and history have defined us.',
  },
  {
    title: 'The Warmth of Other Suns',
    author: 'Isabel Wilkerson',
    isbn: '9780679763888',
    genre: 'HISTORY',
    description:
      'The epic story of America\'s Great Migration through the stories of three Black Americans who journeyed from the South to the North and West.',
  },
  {
    title: 'A People\'s History of the United States',
    author: 'Howard Zinn',
    isbn: '9780060838652',
    genre: 'HISTORY',
    description:
      'American history told from the perspective of ordinary people — indigenous Americans, slaves, women workers, and others often left out of official accounts.',
  },
  {
    title: 'The Wright Brothers',
    author: 'David McCullough',
    isbn: '9781476728742',
    genre: 'HISTORY',
    description:
      'The inspiring story of the two bicycle mechanics from Ohio who solved the problem of flight, based on family letters and diaries never previously published.',
  },
  {
    title: 'Caesar: Life of a Colossus',
    author: 'Adrian Goldsworthy',
    isbn: '9780300126891',
    genre: 'HISTORY',
    description:
      'The most complete and authoritative biography of Julius Caesar, tracing his life from youth through his military campaigns to his assassination.',
  },
  {
    title: 'The Splendid and the Vile',
    author: 'Erik Larson',
    isbn: '9780385348720',
    genre: 'HISTORY',
    description:
      'A vivid portrait of Winston Churchill and his family during the Blitz, drawn from diaries and letters that bring the period to life with novelistic detail.',
  },
  {
    title: 'Alexander Hamilton',
    author: 'Ron Chernow',
    isbn: '9780143034759',
    genre: 'HISTORY',
    description:
      'The comprehensive biography of one of America\'s most brilliant and controversial Founding Fathers, the inspiration for the Broadway musical.',
  },
  {
    title: 'Team of Rivals',
    author: 'Doris Kearns Goodwin',
    isbn: '9780684824901',
    genre: 'HISTORY',
    description:
      'The story of Lincoln\'s political genius, as shown by his decision to make his chief rivals members of his cabinet during the Civil War.',
  },
  {
    title: 'The Devil in the White City',
    author: 'Erik Larson',
    isbn: '9780375725609',
    genre: 'HISTORY',
    description:
      'The parallel stories of architect Daniel Burnham who built the 1893 Chicago World\'s Fair and Dr. H.H. Holmes who used it as hunting grounds.',
  },
  {
    title: 'Band of Brothers',
    author: 'Stephen E. Ambrose',
    isbn: '9780743247467',
    genre: 'HISTORY',
    description:
      'The inspiring story of E Company, 506th Regiment, 101st Airborne from training through D-Day to the German surrender, based on interviews with veterans.',
  },
  {
    title: 'The Crusades',
    author: 'Thomas Asbridge',
    isbn: '9780060787578',
    genre: 'HISTORY',
    description:
      'A comprehensive and balanced history of the Crusades that examines both Christian and Muslim perspectives on these world-shaping holy wars.',
  },
  {
    title: 'Empire of the Summer Moon',
    author: 'S.C. Gwynne',
    isbn: '9781416591054',
    genre: 'HISTORY',
    description:
      'The epic true story of the rise and fall of the Comanche empire and the forty-year battle for Texas, centered on Quanah Parker.',
  },
  {
    title: 'The Storm Before the Storm',
    author: 'Mike Duncan',
    isbn: '9781610397216',
    genre: 'HISTORY',
    description:
      'The story of the generation before Julius Caesar, whose political conflicts, corruption, and violence paved the way for the fall of the Roman Republic.',
  },
  {
    title: 'The Art of War',
    author: 'Sun Tzu',
    isbn: '9780195014761',
    genre: 'HISTORY',
    description:
      'The ancient Chinese military treatise attributed to Sun Tzu, one of the oldest and most influential texts on military strategy, still studied worldwide.',
  },
  {
    title: 'The Byzantine Empire',
    author: 'John Julius Norwich',
    isbn: '9780679772699',
    genre: 'HISTORY',
    description:
      'A sweeping narrative history of the Byzantine Empire from Constantine the Great to the fall of Constantinople, the longest-lived empire in history.',
  },
  {
    title: 'The Plantagenets',
    author: 'Dan Jones',
    isbn: '9780143124924',
    genre: 'HISTORY',
    description:
      'The epic story of England\'s most dramatic royal dynasty, the Plantagenets, who ruled from 1154 to 1485 and created the framework of modern England.',
  },
  {
    title: 'Paris 1919',
    author: 'Margaret MacMillan',
    isbn: '9780375760525',
    genre: 'HISTORY',
    description:
      'The story of the Paris Peace Conference of 1919 that remade the world after World War I, drawing borders that shaped the 20th century.',
  },
  {
    title: 'The Guns of August',
    author: 'Barbara Tuchman',
    isbn: '9780345476098',
    genre: 'HISTORY',
    description:
      'The Pulitzer Prize-winning account of the first weeks of World War I, showing how the war that wasn\'t supposed to happen actually began.',
  },
  {
    title: 'Longitude',
    author: 'Dava Sobel',
    isbn: '9780802713124',
    genre: 'HISTORY',
    description:
      'The true story of a lone genius who solved the greatest scientific problem of his time — determining longitude at sea — and how the establishment tried to stop him.',
  },

  // ── BIOGRAPHY (25) ───────────────────────────────────────────────────────
  {
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    isbn: '9781451648539',
    genre: 'BIOGRAPHY',
    description:
      'The definitive biography of Apple\'s co-founder, based on more than forty interviews with Jobs and interviews with family, friends, and colleagues.',
  },
  {
    title: 'Elon Musk',
    author: 'Walter Isaacson',
    isbn: '9781982181284',
    genre: 'BIOGRAPHY',
    description:
      'The definitive biography of Elon Musk, based on two years of access to Musk himself, covering SpaceX, Tesla, Twitter, and the mind of the world\'s most disruptive entrepreneur.',
  },
  {
    title: 'Leonardo da Vinci',
    author: 'Walter Isaacson',
    isbn: '9781501139154',
    genre: 'BIOGRAPHY',
    description:
      'A biography of history\'s ultimate Renaissance man, drawing on his notebooks to show how his curiosity, imagination, and ability to connect art and science made him a genius.',
  },
  {
    title: 'Long Walk to Freedom',
    author: 'Nelson Mandela',
    isbn: '9780316548182',
    genre: 'BIOGRAPHY',
    description:
      'Nelson Mandela\'s autobiography, tracing his childhood through his 27 years in prison and his election as South Africa\'s first democratic president.',
  },
  {
    title: 'The Story of My Experiments with Truth',
    author: 'Mahatma Gandhi',
    isbn: '9780807059098',
    genre: 'BIOGRAPHY',
    description:
      'Gandhi\'s autobiography covering his life from childhood through 1921, detailing his experiments in truth and nonviolence that led to Indian independence.',
  },
  {
    title: 'Churchill',
    author: 'Andrew Roberts',
    isbn: '9780525559429',
    genre: 'BIOGRAPHY',
    description:
      'The most authoritative Churchill biography in a generation, written with full access to his personal diaries and newly released documents.',
  },
  {
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    isbn: '9780553577129',
    genre: 'BIOGRAPHY',
    description:
      'Anne Frank\'s moving diary written while in hiding from the Nazis, offering an intimate portrait of adolescence under the shadow of the Holocaust.',
  },
  {
    title: 'I Know Why the Caged Bird Sings',
    author: 'Maya Angelou',
    isbn: '9780345514400',
    genre: 'BIOGRAPHY',
    description:
      'Maya Angelou\'s memoir of growing up as a Black girl in the American South in the 1930s, exploring identity, race, and the healing power of literature.',
  },
  {
    title: 'Open',
    author: 'Andre Agassi',
    isbn: '9780307388407',
    genre: 'BIOGRAPHY',
    description:
      'Tennis legend Andre Agassi\'s candid autobiography, revealing the contradictions of a man who hated tennis but became one of the sport\'s greatest champions.',
  },
  {
    title: 'Becoming',
    author: 'Michelle Obama',
    isbn: '9781524763138',
    genre: 'BIOGRAPHY',
    description:
      'Michelle Obama\'s deeply personal memoir about her journey from her childhood in Chicago to her years as First Lady of the United States.',
  },
  {
    title: 'Born a Crime',
    author: 'Trevor Noah',
    isbn: '9780399588174',
    genre: 'BIOGRAPHY',
    description:
      'Trevor Noah\'s memoir of growing up mixed-race in apartheid South Africa, where his very existence was illegal, told with humor and heart.',
  },
  {
    title: 'The Glass Castle',
    author: 'Jeannette Walls',
    isbn: '9780743247542',
    genre: 'BIOGRAPHY',
    description:
      'Jeannette Walls\'s candid memoir about growing up with brilliant, deeply dysfunctional parents who never prepared their children for adult life.',
  },
  {
    title: 'Shoe Dog',
    author: 'Phil Knight',
    isbn: '9781501135927',
    genre: 'BIOGRAPHY',
    description:
      'Nike founder Phil Knight\'s candid memoir about the early years of building Nike, full of risks, failures, and determination that made it a global brand.',
  },
  {
    title: 'The Autobiography of Malcolm X',
    author: 'Malcolm X & Alex Haley',
    isbn: '9780345376718',
    genre: 'BIOGRAPHY',
    description:
      'Malcolm X\'s powerful autobiography traces his transformation from street hustler to a towering figure in the civil rights movement.',
  },
  {
    title: 'Albert Einstein: His Life and Universe',
    author: 'Walter Isaacson',
    isbn: '9780743264747',
    genre: 'BIOGRAPHY',
    description:
      'Isaacson\'s biography of Einstein shows how his curiosity, imagination, and rebelliousness fueled his revolutionary scientific discoveries.',
  },
  {
    title: 'The Story of My Life',
    author: 'Helen Keller',
    isbn: '9780486292380',
    genre: 'BIOGRAPHY',
    description:
      'Helen Keller\'s remarkable autobiography about overcoming deafblindness and her partnership with teacher Anne Sullivan that opened up the world to her.',
  },
  {
    title: 'Into the Wild',
    author: 'Jon Krakauer',
    isbn: '9780385486804',
    genre: 'BIOGRAPHY',
    description:
      'The story of Christopher McCandless, who gave away his savings and hitchhiked to Alaska to live in the wilderness, where he was found dead at 24.',
  },
  {
    title: 'The Innovator\'s Dilemma',
    author: 'Clayton M. Christensen',
    isbn: '9780062060242',
    genre: 'BIOGRAPHY',
    description:
      'Christensen\'s landmark book on disruptive innovation and why great companies fail when faced with radical technological change.',
  },
  {
    title: 'Kitchen Confidential',
    author: 'Anthony Bourdain',
    isbn: '9780060934910',
    genre: 'BIOGRAPHY',
    description:
      'Anthony Bourdain\'s wild memoir about his life in professional kitchens, full of dark humor, culinary insight, and tales of the restaurant underground.',
  },
  {
    title: 'On Writing',
    author: 'Stephen King',
    isbn: '9781439156810',
    genre: 'BIOGRAPHY',
    description:
      'Part memoir, part master class on the craft of writing, Stephen King shares his life story and practical advice on how to become a better writer.',
  },
  {
    title: 'Dreams from My Father',
    author: 'Barack Obama',
    isbn: '9781400082773',
    genre: 'BIOGRAPHY',
    description:
      'Obama\'s memoir about his childhood in Hawaii and Indonesia, his time in Chicago as a community organizer, and his journey to understanding his identity.',
  },
  {
    title: 'A Beautiful Mind',
    author: 'Sylvia Nasar',
    isbn: '9780743224574',
    genre: 'BIOGRAPHY',
    description:
      'The biography of John Nash, the brilliant mathematician who descended into schizophrenia and eventually recovered to win the Nobel Prize.',
  },
  {
    title: 'The Diary of Frida Kahlo',
    author: 'Frida Kahlo',
    isbn: '9780810959545',
    genre: 'BIOGRAPHY',
    description:
      'The intimate diary kept by Frida Kahlo in the last decade of her life, containing her personal thoughts, poetry, and vivid drawings.',
  },
  {
    title: 'Benjamin Franklin: An American Life',
    author: 'Walter Isaacson',
    isbn: '9780684807614',
    genre: 'BIOGRAPHY',
    description:
      'A comprehensive biography of America\'s most fascinating Founding Father, the only one who signed all the founding documents of the United States.',
  },
  {
    title: 'My Brilliant Friend',
    author: 'Elena Ferrante',
    isbn: '9781609450786',
    genre: 'BIOGRAPHY',
    description:
      'The first in the Neapolitan Novels, a rich, multi-layered novel about two friends growing up in Naples, and the relationship at the center of their lives.',
  },

  // ── MYSTERY (25) ─────────────────────────────────────────────────────────
  {
    title: 'Gone Girl',
    author: 'Gillian Flynn',
    isbn: '9780307588364',
    genre: 'MYSTERY',
    description:
      'On their fifth wedding anniversary, Nick Dunne\'s wife Amy disappears, and the clues she leaves behind paint a very disturbing picture of their marriage.',
  },
  {
    title: 'The Girl with the Dragon Tattoo',
    author: 'Stieg Larsson',
    isbn: '9780307949486',
    genre: 'MYSTERY',
    description:
      'Journalist Mikael Blomkvist and hacker Lisbeth Salander investigate a decades-old disappearance within a wealthy Swedish family with dark secrets.',
  },
  {
    title: 'And Then There Were None',
    author: 'Agatha Christie',
    isbn: '9780062073488',
    genre: 'MYSTERY',
    description:
      'Ten strangers are lured to an isolated island and begin to die one by one. Christie\'s ingenious plot remains the best-selling mystery novel of all time.',
  },
  {
    title: 'The Hound of the Baskervilles',
    author: 'Arthur Conan Doyle',
    isbn: '9780140437867',
    genre: 'MYSTERY',
    description:
      'Sherlock Holmes investigates the death of Sir Charles Baskerville and the legend of a spectral hound that haunts the Baskerville family on the Dartmoor moors.',
  },
  {
    title: 'In the Woods',
    author: 'Tana French',
    isbn: '9780143113492',
    genre: 'MYSTERY',
    description:
      'Dublin Murder Squad detective Rob Ryan investigates the murder of a young girl near the woods where, as a child, he witnessed something terrible.',
  },
  {
    title: 'The Big Sleep',
    author: 'Raymond Chandler',
    isbn: '9780394758282',
    genre: 'MYSTERY',
    description:
      'Private detective Philip Marlowe is hired by an aging general whose family is being blackmailed, leading him into a world of crime in Los Angeles.',
  },
  {
    title: 'Murder on the Orient Express',
    author: 'Agatha Christie',
    isbn: '9780062073501',
    genre: 'MYSTERY',
    description:
      'Hercule Poirot is trapped on a snowbound train with a murder victim and thirteen suspects, leading to his most complex and surprising solution.',
  },
  {
    title: 'The Maltese Falcon',
    author: 'Dashiell Hammett',
    isbn: '9780679722649',
    genre: 'MYSTERY',
    description:
      'San Francisco private eye Sam Spade becomes entangled in a deadly search for a jewel-encrusted statuette of a black bird in this hardboiled classic.',
  },
  {
    title: 'Big Little Lies',
    author: 'Liane Moriarty',
    isbn: '9780399167065',
    genre: 'MYSTERY',
    description:
      'Three women in an idyllic coastal town share seemingly perfect lives until a murder at a school fundraiser exposes the dark truths beneath the surface.',
  },
  {
    title: 'The Name of the Rose',
    author: 'Umberto Eco',
    isbn: '9780544176560',
    genre: 'MYSTERY',
    description:
      'A medieval monk and his novice investigate a series of murders in a wealthy Italian abbey in this intellectual thriller steeped in theology and semiotics.',
  },
  {
    title: 'Sharp Objects',
    author: 'Gillian Flynn',
    isbn: '9780307341556',
    genre: 'MYSTERY',
    description:
      'Reporter Camille Preaker returns to her small hometown to cover the murders of two girls, only to find herself entangled in a web of family secrets.',
  },
  {
    title: 'The Girl on the Train',
    author: 'Paula Hawkins',
    isbn: '9781594633669',
    genre: 'MYSTERY',
    description:
      'Rachel, a troubled alcoholic, witnesses something shocking during her daily train commute and becomes entangled in a missing persons investigation.',
  },
  {
    title: 'Rebecca',
    author: 'Daphne du Maurier',
    isbn: '9780380730407',
    genre: 'MYSTERY',
    description:
      'A young woman marries a wealthy widower and moves to his estate Manderley, where she is haunted by the shadow of his beautiful and mysterious first wife.',
  },
  {
    title: 'The Silence of the Lambs',
    author: 'Thomas Harris',
    isbn: '9780312924584',
    genre: 'MYSTERY',
    description:
      'FBI trainee Clarice Starling must enlist the help of imprisoned genius and cannibal Dr. Hannibal Lecter to catch a new serial killer.',
  },
  {
    title: 'In a Dark, Dark Wood',
    author: 'Ruth Ware',
    isbn: '9781501112331',
    genre: 'MYSTERY',
    description:
      'A reclusive writer attends a bachelorette party in a remote glass house in the woods, where the weekend quickly turns deadly and terrifying.',
  },
  {
    title: 'The Thursday Murder Club',
    author: 'Richard Osman',
    isbn: '9780241988268',
    genre: 'MYSTERY',
    description:
      'Four unlikely crime-solvers in a retirement village meet weekly to solve cold cases until a very live murder lands on their doorstep.',
  },
  {
    title: 'Knives Out',
    author: 'Rian Johnson',
    isbn: '9781681884820',
    genre: 'MYSTERY',
    description:
      'When famous crime novelist Harlan Thrombey is found dead at his estate, detective Benoit Blanc must untangle the web of lies from a dysfunctional family.',
  },
  {
    title: 'The Secret History',
    author: 'Donna Tartt',
    isbn: '9781400031702',
    genre: 'MYSTERY',
    description:
      'A group of classics students at a Vermont college conspire to commit murder, and then struggle with the psychological aftermath of their crime.',
  },
  {
    title: 'The Outsider',
    author: 'Stephen King',
    isbn: '9781501180989',
    genre: 'MYSTERY',
    description:
      'A detective investigates a gruesome murder in a small Oklahoma town, only to find that the prime suspect was in two places at the same time.',
  },
  {
    title: 'Dark Places',
    author: 'Gillian Flynn',
    isbn: '9780307341570',
    genre: 'MYSTERY',
    description:
      'Libby Day survived her family\'s massacre as a child and testified against her brother. Decades later, she begins to question what she really saw.',
  },
  {
    title: 'Verity',
    author: 'Colleen Hoover',
    isbn: '9781538724736',
    genre: 'MYSTERY',
    description:
      'Struggling writer Lowen Ashby discovers a horrifying manuscript in bestselling author Verity Crawford\'s home that reveals dark truths about her past.',
  },
  {
    title: 'The Murders in the Rue Morgue',
    author: 'Edgar Allan Poe',
    isbn: '9780486284736',
    genre: 'MYSTERY',
    description:
      'Edgar Allan Poe\'s foundational detective story, featuring the brilliant C. Auguste Dupin who solves an apparently impossible locked-room murder.',
  },
  {
    title: 'The Woman in White',
    author: 'Wilkie Collins',
    isbn: '9780141439617',
    genre: 'MYSTERY',
    description:
      'A Victorian sensation novel about a mysterious woman in white, a sinister conspiracy, and a young drawing master drawn into a web of deceit and danger.',
  },
  {
    title: 'Magpie Murders',
    author: 'Anthony Horowitz',
    isbn: '9780062645227',
    genre: 'MYSTERY',
    description:
      'An editor discovers a murder mystery manuscript with its final chapter missing — and then finds that its author has died under suspicious circumstances.',
  },
  {
    title: 'The Devotion of Suspect X',
    author: 'Keigo Higashino',
    isbn: '9781250002266',
    genre: 'MYSTERY',
    description:
      'A brilliant mathematician helps his neighbor cover up a murder, then watches as a detective physicist slowly unravels the perfect crime he constructed.',
  },

  // ── FANTASY (25) ─────────────────────────────────────────────────────────
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    isbn: '9780547928227',
    genre: 'FANTASY',
    description:
      'Bilbo Baggins is whisked away from his comfortable hobbit-hole by the wizard Gandalf and thirteen dwarves on a quest to reclaim a treasure guarded by the dragon Smaug.',
  },
  {
    title: 'Harry Potter and the Sorcerer\'s Stone',
    author: 'J.K. Rowling',
    isbn: '9780439708180',
    genre: 'FANTASY',
    description:
      'Orphaned Harry Potter discovers he is a wizard and enters Hogwarts School of Witchcraft and Wizardry, where he learns about his past and a terrible enemy.',
  },
  {
    title: 'The Name of the Wind',
    author: 'Patrick Rothfuss',
    isbn: '9780756404741',
    genre: 'FANTASY',
    description:
      'The story of Kvothe, told in his own words — a magician, musician, and legend who grew from an orphaned street kid to the most notorious figure of his time.',
  },
  {
    title: 'The Way of Kings',
    author: 'Brandon Sanderson',
    isbn: '9780765326355',
    genre: 'FANTASY',
    description:
      'The first book of The Stormlight Archive, a vast epic about a world ravaged by storms and war, and three people whose stories will change the world.',
  },
  {
    title: 'American Gods',
    author: 'Neil Gaiman',
    isbn: '9780060558123',
    genre: 'FANTASY',
    description:
      'Newly released from prison, Shadow encounters a mysterious Mr. Wednesday and is pulled into a war between old gods brought to America by immigrants and new gods of technology.',
  },
  {
    title: 'The Lord of the Rings',
    author: 'J.R.R. Tolkien',
    isbn: '9780544003415',
    genre: 'FANTASY',
    description:
      'The epic quest to destroy the One Ring of Power, following Frodo Baggins and his companions across Middle-earth in the defining work of modern fantasy.',
  },
  {
    title: 'A Game of Thrones',
    author: 'George R.R. Martin',
    isbn: '9780553588486',
    genre: 'FANTASY',
    description:
      'The first book in A Song of Ice and Fire, a brutal and epic saga of noble families fighting for control of the Iron Throne of the Seven Kingdoms.',
  },
  {
    title: 'The Blade Itself',
    author: 'Joe Abercrombie',
    isbn: '9780316387316',
    genre: 'FANTASY',
    description:
      'The first book of The First Law trilogy, introducing Inquisitor Glokta, Logen Ninefingers, and a world where heroes are morally ambiguous and idealism is punished.',
  },
  {
    title: 'Mistborn: The Final Empire',
    author: 'Brandon Sanderson',
    isbn: '9780765311788',
    genre: 'FANTASY',
    description:
      'In a world of ash and mist ruled by an immortal tyrant, a young thief discovers she is Mistborn — able to use metal to fuel superhuman abilities — and joins a revolution.',
  },
  {
    title: 'Good Omens',
    author: 'Terry Pratchett & Neil Gaiman',
    isbn: '9780060853976',
    genre: 'FANTASY',
    description:
      'The Apocalypse is coming and both Heaven and Hell are preparing, but an angel and a demon who have grown rather fond of Earth have other plans.',
  },
  {
    title: 'Jonathan Strange & Mr Norrell',
    author: 'Susanna Clarke',
    isbn: '9781582344164',
    genre: 'FANTASY',
    description:
      'Set in an alternate nineteenth-century England where magic once existed, two very different magicians attempt to restore English magic with unforeseen consequences.',
  },
  {
    title: 'Assassin\'s Apprentice',
    author: 'Robin Hobb',
    isbn: '9780553573398',
    genre: 'FANTASY',
    description:
      'Young Fitz, the bastard son of a prince, is raised at court and trained as a royal assassin, developing a rare magical gift that may save or doom him.',
  },
  {
    title: 'The Lies of Locke Lamora',
    author: 'Scott Lynch',
    isbn: '9780553804676',
    genre: 'FANTASY',
    description:
      'Locke Lamora and his gang of Gentleman Bastards con the richest citizens of Camorr, until they run afoul of someone far more dangerous than themselves.',
  },
  {
    title: 'Piranesi',
    author: 'Susanna Clarke',
    isbn: '9781635575637',
    genre: 'FANTASY',
    description:
      'Piranesi lives in a house with infinite halls and staircases, moving tides and ancient statues. Only he and one other inhabit this impossible world.',
  },
  {
    title: 'The Night Circus',
    author: 'Erin Morgenstern',
    isbn: '9780307744432',
    genre: 'FANTASY',
    description:
      'Two young magicians, Celia and Marco, are pitted against each other in a mysterious competition centered around an enchanting black and white circus.',
  },
  {
    title: 'Circe',
    author: 'Madeline Miller',
    isbn: '9780316556347',
    genre: 'FANTASY',
    description:
      'The story of Circe, daughter of the sun god Helios, who discovers she has the power of witchcraft and must choose between the gods she was born from and mortals she has come to love.',
  },
  {
    title: 'The Final Empire',
    author: 'Brandon Sanderson',
    isbn: '9780765377135',
    genre: 'FANTASY',
    description:
      'A standalone fantasy adventure set in a world where ash falls from the sky and mist dominates the night, and where a young street thief plans to overthrow an immortal ruler.',
  },
  {
    title: 'Stardust',
    author: 'Neil Gaiman',
    isbn: '9780061689246',
    genre: 'FANTASY',
    description:
      'Young Tristran crosses the wall into the magical land of Faerie to retrieve a fallen star for the girl he loves, and discovers the star is not what he expected.',
  },
  {
    title: 'The Wizard of Earthsea',
    author: 'Ursula K. Le Guin',
    isbn: '9780553383041',
    genre: 'FANTASY',
    description:
      'A young boy with a gift for magic attends a school for wizards and, through arrogance, releases a shadow creature that he must hunt across the Earthsea archipelago.',
  },
  {
    title: 'The Dragonbone Chair',
    author: 'Tad Williams',
    isbn: '9780886773847',
    genre: 'FANTASY',
    description:
      'Kitchen boy Simon is caught up in a world-altering conflict after the king dies and his heir brings the kingdom to the brink of catastrophe.',
  },
  {
    title: 'Words of Radiance',
    author: 'Brandon Sanderson',
    isbn: '9780765326362',
    genre: 'FANTASY',
    description:
      'The second volume of The Stormlight Archive, as Kaladin and Shallan join forces on the Shattered Plains while ancient evils prepare to return.',
  },
  {
    title: 'The Poppy War',
    author: 'R.F. Kuang',
    isbn: '9780062662576',
    genre: 'FANTASY',
    description:
      'A young war orphan\'s exceptional performance on the imperial exam wins her a place at the most elite military school in the empire, where she discovers gods and darkness.',
  },
  {
    title: 'Legends & Lattes',
    author: 'Travis Baldree',
    isbn: '9781250884480',
    genre: 'FANTASY',
    description:
      'A retired orc mercenary opens the first coffee shop in the city of Thune, pursuing a quiet life, but making enemies and friends in equal measure.',
  },
  {
    title: 'The Priory of the Orange Tree',
    author: 'Samantha Shannon',
    isbn: '9781635570298',
    genre: 'FANTASY',
    description:
      'A standalone epic fantasy about a world divided by ancient enmity, featuring three women on a quest to prevent a dragon apocalypse.',
  },
  {
    title: 'Elantris',
    author: 'Brandon Sanderson',
    isbn: '9780765350374',
    genre: 'FANTASY',
    description:
      'Ten years ago Elantris was the city of the gods, shining and magical. Now its citizens are trapped — undead, unable to heal, slowly going mad.',
  },

  // ── NON_FICTION (25) ─────────────────────────────────────────────────────
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    isbn: '9780374533557',
    genre: 'NON_FICTION',
    description:
      'Nobel laureate Kahneman explores the two systems that drive the way we think — the fast, intuitive System 1 and the slower, deliberate System 2.',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    isbn: '9780735211292',
    genre: 'NON_FICTION',
    description:
      'A practical guide to building good habits and breaking bad ones, based on the idea that tiny changes compound into remarkable results over time.',
  },
  {
    title: 'The 48 Laws of Power',
    author: 'Robert Greene',
    isbn: '9780140280197',
    genre: 'NON_FICTION',
    description:
      'Drawing on the lives of strategists, courtiers, and historical figures, Robert Greene distills 3,000 years of the history of power into 48 laws.',
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    isbn: '9781455586691',
    genre: 'NON_FICTION',
    description:
      'Newport argues that the ability to focus without distraction is becoming rare and valuable, and provides a rigorous training regimen for cultivating deep work.',
  },
  {
    title: 'Man\'s Search for Meaning',
    author: 'Viktor E. Frankl',
    isbn: '9780807014271',
    genre: 'NON_FICTION',
    description:
      'Psychiatrist Viktor Frankl\'s memoir of surviving the Holocaust and his discovery of logotherapy — the idea that finding meaning in suffering is the key to endurance.',
  },
  {
    title: 'The Power of Now',
    author: 'Eckhart Tolle',
    isbn: '9781577314806',
    genre: 'NON_FICTION',
    description:
      'A guide to spiritual enlightenment that argues most suffering comes from an over-identification with the mind, and that peace comes from living in the present.',
  },
  {
    title: 'Outliers',
    author: 'Malcolm Gladwell',
    isbn: '9780316017930',
    genre: 'NON_FICTION',
    description:
      'Gladwell examines what makes high-achievers different, arguing that opportunity, culture, and timing play as large a role as talent and ambition.',
  },
  {
    title: 'The Tipping Point',
    author: 'Malcolm Gladwell',
    isbn: '9780316346627',
    genre: 'NON_FICTION',
    description:
      'How little things make a big difference — the moment when an idea, product, or behavior crosses a threshold and spreads like wildfire.',
  },
  {
    title: 'Blink',
    author: 'Malcolm Gladwell',
    isbn: '9780316010665',
    genre: 'NON_FICTION',
    description:
      'An examination of rapid cognition — the kind of thinking that happens in the blink of an eye — and when to trust or distrust these snap judgments.',
  },
  {
    title: 'Zero to One',
    author: 'Peter Thiel',
    isbn: '9780804139021',
    genre: 'NON_FICTION',
    description:
      'Peter Thiel\'s contrarian thinking about startups, arguing that true innovation means going from zero to one — creating something genuinely new, not copying.',
  },
  {
    title: 'The Four Agreements',
    author: 'Don Miguel Ruiz',
    isbn: '9781878424310',
    genre: 'NON_FICTION',
    description:
      'Drawing on ancient Toltec wisdom, Ruiz identifies four self-limiting beliefs that rob us of joy and create needless suffering in our lives.',
  },
  {
    title: 'Meditations',
    author: 'Marcus Aurelius',
    isbn: '9780812968255',
    genre: 'NON_FICTION',
    description:
      'The personal journal of Roman Emperor Marcus Aurelius, a series of reflections on Stoic philosophy and how to live a virtuous and rational life.',
  },
  {
    title: 'The Subtle Art of Not Giving a F*ck',
    author: 'Mark Manson',
    isbn: '9780062641540',
    genre: 'NON_FICTION',
    description:
      'A counterintuitive approach to living a good life, arguing that the key to a better life is not caring about more things, but caring about less.',
  },
  {
    title: 'Start with Why',
    author: 'Simon Sinek',
    isbn: '9781591846444',
    genre: 'NON_FICTION',
    description:
      'Sinek\'s case that the most inspiring leaders and organizations think, act, and communicate from the inside out — starting with why, not what.',
  },
  {
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen R. Covey',
    isbn: '9780743269513',
    genre: 'NON_FICTION',
    description:
      'Covey\'s principles-based approach to personal and professional effectiveness, built on the idea that character, not personality, is the foundation of success.',
  },
  {
    title: 'Rich Dad Poor Dad',
    author: 'Robert T. Kiyosaki',
    isbn: '9781612680194',
    genre: 'NON_FICTION',
    description:
      'Kiyosaki\'s personal finance classic arguing that financial literacy — understanding assets versus liabilities — is the key to wealth.',
  },
  {
    title: 'The Body Keeps the Score',
    author: 'Bessel van der Kolk',
    isbn: '9780143127741',
    genre: 'NON_FICTION',
    description:
      'A pioneering psychiatrist explores how trauma affects the mind and body, and innovative treatments that can help heal PTSD and reclaim lives.',
  },
  {
    title: 'Quiet',
    author: 'Susan Cain',
    isbn: '9780307352149',
    genre: 'NON_FICTION',
    description:
      'Cain\'s argument that introversion is an undervalued trait in our extrovert-celebrating culture, and that the world needs introverts to think deeply.',
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    isbn: '9780307887894',
    genre: 'NON_FICTION',
    description:
      'A methodology for developing businesses and products that aims to shorten product development cycles and rapidly discover if a business model is viable.',
  },
  {
    title: 'Never Split the Difference',
    author: 'Chris Voss',
    isbn: '9780062407801',
    genre: 'NON_FICTION',
    description:
      'Former FBI hostage negotiator Chris Voss teaches negotiation techniques that work by acknowledging the emotional side of every conversation.',
  },
  {
    title: 'How to Win Friends and Influence People',
    author: 'Dale Carnegie',
    isbn: '9780671027032',
    genre: 'NON_FICTION',
    description:
      'Carnegie\'s timeless classic on interpersonal skills, teaching how to make people like you, win others to your way of thinking, and change behavior.',
  },
  {
    title: 'The Gifts of Imperfection',
    author: 'Brené Brown',
    isbn: '9781592858491',
    genre: 'NON_FICTION',
    description:
      'Brown\'s guide to wholehearted living, arguing that authenticity, vulnerability, and self-compassion are the foundations of a meaningful life.',
  },
  {
    title: 'Essentialism',
    author: 'Greg McKeown',
    isbn: '9780804137379',
    genre: 'NON_FICTION',
    description:
      'The disciplined pursuit of less — how to focus only on what is absolutely essential and eliminate everything else to make the highest possible contribution.',
  },
  {
    title: 'Grit',
    author: 'Angela Duckworth',
    isbn: '9781501111105',
    genre: 'NON_FICTION',
    description:
      'Psychologist Angela Duckworth shows that the combination of passion and perseverance — grit — is the best predictor of success in any field.',
  },
  {
    title: 'Educated',
    author: 'Tara Westover',
    isbn: '9780399590504',
    genre: 'NON_FICTION',
    description:
      'Tara Westover\'s memoir of growing up in the mountains of Idaho without formal schooling, and how education became her path to a new world.',
  },
];

async function seed(): Promise<void> {
  // Skip seeding if books already exist — makes npm start safe to run multiple times
  const existingCount = await prisma.book.count();
  if (existingCount > 0) {
    console.log(`Skipping seed — ${existingCount} books already in database.`);
    return;
  }

  console.log('Seeding 200 books...');

  const booksWithCopies = books.map((book) => {
    const totalCopies = randomCopies(2, 5);
    return {
      ...book,
      coverImageUrl: coverUrl(book.isbn),
      totalCopies,
      // On a fresh seed, every copy is available
      availableCopies: totalCopies,
    };
  });

  await prisma.book.createMany({ data: booksWithCopies });

  console.log('✅ Seeded successfully');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
