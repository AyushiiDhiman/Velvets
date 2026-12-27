// Additional genres. Only well-known real books; no invented ratings or links.
// Read links are generated in services/books.js (search links that always resolve).
// `free: true` = public domain, legally readable online in full.
module.exports = {
  'rom-com': [
    { id: 'rc1', title: 'The Hating Game', author: 'Sally Thorne', description: 'Two rival executive assistants, one office, and a war of wits that turns into something else.' },
    { id: 'rc2', title: 'Beach Read', author: 'Emily Henry', description: 'A romance writer and a literary author swap genres for a summer and find more than words.' },
    { id: 'rc3', title: 'Book Lovers', author: 'Emily Henry', description: 'A ruthless literary agent keeps bumping into the editor she clashed with, this time in a small town.' },
    { id: 'rc4', title: 'The Kiss Quotient', author: 'Helen Hoang', description: 'A brilliant economist hires an escort to teach her about relationships and learns more than she planned.' },
    { id: 'rc5', title: 'Red, White & Royal Blue', author: 'Casey McQuiston', description: 'The First Son of the United States and a British prince are forced into a fake friendship.' },
    { id: 'rc6', title: 'The Love Hypothesis', author: 'Ali Hazelwood', description: 'A PhD student fakes a relationship with a famous professor to convince her best friend she is over her ex.' },
    { id: 'rc7', title: "Bridget Jones's Diary", author: 'Helen Fielding', description: 'The funny, painfully relatable diary of a thirty-something navigating work, family and love.' },
    { id: 'rc8', title: 'Me Before You', author: 'Jojo Moyes', description: 'A caregiver and her charge change each other in a story that is both funny and heartbreaking.' },
    { id: 'rc9', title: 'Pride and Prejudice', author: 'Jane Austen', free: true, description: 'The original enemies-to-lovers classic, wit and manners included.' },
  ],
  fantasy: [
    { id: 'fa1', title: 'The Hobbit', author: 'J.R.R. Tolkien', description: 'Bilbo Baggins is swept into a dragon-hunting adventure he never wanted.' },
    { id: 'fa2', title: "Harry Potter and the Sorcerer's Stone", author: 'J.K. Rowling', description: 'An orphan discovers he is a wizard and starts at Hogwarts.' },
    { id: 'fa3', title: 'The Name of the Wind', author: 'Patrick Rothfuss', description: 'The legendary Kvothe tells the true story of his life, from street orphan to arcane university.' },
    { id: 'fa4', title: 'A Game of Thrones', author: 'George R.R. Martin', description: 'Noble families fight for the Iron Throne while an older threat stirs in the north.' },
    { id: 'fa5', title: 'Mistborn: The Final Empire', author: 'Brandon Sanderson', description: 'A crew of thieves plots to overthrow an immortal tyrant using a metal-based magic system.' },
    { id: 'fa6', title: 'The Fellowship of the Ring', author: 'J.R.R. Tolkien', description: 'The first part of the epic quest to destroy the One Ring.' },
    { id: 'fa7', title: 'Circe', author: 'Madeline Miller', description: 'The witch of Greek myth tells her own story of gods, monsters and mortals.' },
    { id: 'fa8', title: 'The Way of Kings', author: 'Brandon Sanderson', description: 'A sweeping epic of war, honour and ancient powers on the storm-swept world of Roshar.' },
  ],
  mystery: [
    { id: 'my1', title: 'And Then There Were None', author: 'Agatha Christie', description: 'Ten strangers on an island, and one by one they die.' },
    { id: 'my2', title: 'Murder on the Orient Express', author: 'Agatha Christie', description: 'Hercule Poirot investigates a murder aboard a snowbound train.' },
    { id: 'my3', title: 'The Hound of the Baskervilles', author: 'Arthur Conan Doyle', free: true, description: 'Sherlock Holmes confronts a legendary spectral hound on the Devon moors.' },
    { id: 'my4', title: 'The Big Sleep', author: 'Raymond Chandler', description: 'Private detective Philip Marlowe is hired by a dying millionaire and dragged into a web of secrets.' },
    { id: 'my5', title: 'In the Woods', author: 'Tana French', description: 'A detective investigates a child murder in the same woods where he lost his childhood friends.' },
    { id: 'my6', title: 'Big Little Lies', author: 'Liane Moriarty', description: 'Three mothers, a school trivia night, and a death that nobody expected.' },
    { id: 'my7', title: 'The Thursday Murder Club', author: 'Richard Osman', description: 'Four retirees in a quiet village meet weekly to solve cold cases, until a real murder lands.' },
    { id: 'my8', title: 'The Murder of Roger Ackroyd', author: 'Agatha Christie', description: 'One of the most famous twist endings in detective fiction.' },
  ],
  biography: [
    { id: 'bi1', title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', description: 'The autobiography of India’s Missile Man, from Rameswaram to the presidency.' },
    { id: 'bi2', title: 'The Story of My Experiments with Truth', author: 'Mohandas K. Gandhi', description: 'Gandhi’s own account of his life and his search for truth.' },
    { id: 'bi3', title: 'Steve Jobs', author: 'Walter Isaacson', description: 'The authorised biography of Apple’s co-founder, based on dozens of interviews.' },
    { id: 'bi4', title: 'Long Walk to Freedom', author: 'Nelson Mandela', description: 'Mandela’s autobiography: from village boy to prisoner to president.' },
    { id: 'bi5', title: 'I Am Malala', author: 'Malala Yousafzai', description: 'The girl who stood up for education and was shot by the Taliban for it.' },
    { id: 'bi6', title: 'Born a Crime', author: 'Trevor Noah', description: 'Growing up mixed-race in apartheid South Africa, told with humour and heart.' },
    { id: 'bi7', title: 'Becoming', author: 'Michelle Obama', description: 'A memoir of growing up on the South Side of Chicago to the White House.' },
    { id: 'bi8', title: 'The Diary of a Young Girl', author: 'Anne Frank', description: 'A teenager’s diary from hiding during the Second World War.' },
  ],
};
