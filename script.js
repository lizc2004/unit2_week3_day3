// Salvo l'endpoint in una costante, cosi e piu comodo da riutilizzare
const booksEndpoint = "https://striveschool-api.herokuapp.com/books";

// Recupero gli elementi della pagina che usero con JavaScript
const booksRow = document.getElementById("books-row");
const loadingMessage = document.getElementById("loading-message");
const errorMessage = document.getElementById("error-message");
const cartList = document.getElementById("cart-list");
const cartCount = document.getElementById("cart-count");

// Provo a leggere il carrello da localStorage
// Se non c'e ancora niente salvato, uso un array vuoto
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Questa funzione salva il carrello in localStorage
const saveCartInLocalStorage = function () {
  localStorage.setItem("cart", JSON.stringify(cart));
};

// Questa funzione disegna a schermo la lista del carrello
const renderCart = function () {
  // Svuoto la lista, cosi la ricreo da zero ogni volta
  cartList.innerHTML = "";

  // Aggiorno il numero totale degli articoli nel carrello
  cartCount.innerText = cart.length;

  // Se il carrello e vuoto, mostro un messaggio semplice
  if (cart.length === 0) {
    cartList.innerHTML =
      '<li class="list-group-item text-muted">Il carrello e vuoto</li>';
    return;
  }

  // Per ogni libro nel carrello creo un elemento della lista
  cart.forEach(function (book, index) {
    const listItem = document.createElement("li");
    listItem.className =
      "list-group-item d-flex justify-content-between align-items-start gap-2";

    // Inserisco titolo e prezzo del libro
    listItem.innerHTML = `
      <div>
        <div class="fw-semibold">${book.title}</div>
        <div class="small text-muted">${book.price} €</div>
      </div>
    `;

    // Creo il bottone per rimuovere il libro dal carrello
    const removeButton = document.createElement("button");
    removeButton.className = "btn btn-sm btn-outline-danger";
    removeButton.innerText = "Rimuovi";

    // Quando clicco, elimino il libro in base alla sua posizione nell'array
    removeButton.addEventListener("click", function () {
      cart.splice(index, 1);
      saveCartInLocalStorage();
      renderCart();
    });

    listItem.appendChild(removeButton);
    cartList.appendChild(listItem);
  });
};

// Questa funzione crea una singola card di Bootstrap per un libro
const createBookCard = function (book) {
  // Creo la colonna responsiva:
  // 1 colonna su mobile, 2 su tablet, 3 su desktop, 4 su schermi molto grandi
  const col = document.createElement("div");
  col.className = "col-12 col-md-6 col-lg-4 col-xl-3";

  // Inserisco la struttura della card
  col.innerHTML = `
    <div class="card book-card shadow-sm">
      <img src="${book.img}" class="card-img-top book-image" alt="${book.title}">
      <div class="card-body d-flex flex-column">
        <h3 class="card-title h5 book-title">${book.title}</h3>
        <p class="card-text fw-bold mb-4">${book.price} €</p>
        <div class="mt-auto d-flex gap-2">
          <button class="btn btn-outline-secondary w-50 discard-btn">Scarta</button>
          <button class="btn btn-primary w-50 buy-btn">Compra ora</button>
        </div>
      </div>
    </div>
  `;

  // Recupero i due pulsanti appena creati
  const discardButton = col.querySelector(".discard-btn");
  const buyButton = col.querySelector(".buy-btn");

  // Se clicco "Scarta", la card sparisce dalla pagina
  discardButton.addEventListener("click", function () {
    col.remove();
  });

  // Se clicco "Compra ora", aggiungo il libro al carrello
  buyButton.addEventListener("click", function () {
    cart.push(book);
    saveCartInLocalStorage();
    renderCart();
  });

  return col;
};

// Questa funzione fa la fetch dei libri
const getBooks = function () {
  fetch(booksEndpoint)
    .then(function (response) {
      // Controllo se la risposta HTTP e andata bene
      if (!response.ok) {
        throw new Error("Risposta non valida");
      }

      // Converto la risposta in JSON
      return response.json();
    })
    .then(function (books) {
      // Nascondo il messaggio di caricamento
      loadingMessage.classList.add("d-none");

      // Per ogni libro creo una card e la aggiungo alla riga
      books.forEach(function (book) {
        const bookCard = createBookCard(book);
        booksRow.appendChild(bookCard);
      });
    })
    .catch(function (error) {
      // Se c'e un errore, lo mostro in console e faccio comparire il messaggio rosso
      console.log(error);
      loadingMessage.classList.add("d-none");
      errorMessage.classList.remove("d-none");
    });
};

// Disegno subito il carrello con gli eventuali dati gia salvati
renderCart();

// Avvio la chiamata fetch quando la pagina viene caricata
getBooks();
