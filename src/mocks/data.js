// Datos simulados del "backend" de la biblioteca "Lecturas para Todos".
// Las fechas de los préstamos están escritas como si hoy fuera FECHA_DATOS. Al responder, el servidor
// las corre para que queden igual de cerca de la fecha real de hoy (ver mocks/biblioteca.js):
// así la aplicación muestra préstamos "al día" y "vencidos" sin importar cuándo se abra.

export const FECHA_DATOS = '2026-12-13'

export const generos = [
  {
    id: 'ficcion',
    nombre: 'Ficción'
  },
  {
    id: 'ciencia-ficcion',
    nombre: 'Ciencia ficción'
  },
  {
    id: 'fantasia',
    nombre: 'Fantasía'
  },
  {
    id: 'misterio',
    nombre: 'Misterio'
  },
  {
    id: 'historia',
    nombre: 'Historia'
  },
  {
    id: 'poesia',
    nombre: 'Poesía'
  },
  {
    id: 'infantil',
    nombre: 'Infantil'
  }
]

// Copias = cantidad de ejemplares que tiene la biblioteca de ese libro
export const libros = [
  {
    isbn: '9789561001374',
    titulo: 'Cien años de soledad',
    autor: 'Gabriel García Márquez',
    anio: 1967,
    genero: 'ficcion',
    copias: 3
  },
  {
    isbn: '9789561002746',
    titulo: 'La casa de los espíritus',
    autor: 'Isabel Allende',
    anio: 1982,
    genero: 'ficcion',
    copias: 2
  },
  {
    isbn: '9789561004115',
    titulo: 'Rayuela',
    autor: 'Julio Cortázar',
    anio: 1963,
    genero: 'ficcion',
    copias: 3
  },
  {
    isbn: '9789561005488',
    titulo: 'El túnel',
    autor: 'Ernesto Sabato',
    anio: 1948,
    genero: 'ficcion',
    copias: 5
  },
  {
    isbn: '9789561006850',
    titulo: 'Pedro Páramo',
    autor: 'Juan Rulfo',
    anio: 1955,
    genero: 'ficcion',
    copias: 2
  },
  {
    isbn: '9789561008229',
    titulo: 'La ciudad y los perros',
    autor: 'Mario Vargas Llosa',
    anio: 1963,
    genero: 'ficcion',
    copias: 2
  },
  {
    isbn: '9789561009592',
    titulo: 'Ficciones',
    autor: 'Jorge Luis Borges',
    anio: 1944,
    genero: 'ficcion',
    copias: 4
  },
  {
    isbn: '9789561010963',
    titulo: 'Los detectives salvajes',
    autor: 'Roberto Bolaño',
    anio: 1998,
    genero: 'ficcion',
    copias: 2
  },
  {
    isbn: '9789561012332',
    titulo: 'Como agua para chocolate',
    autor: 'Laura Esquivel',
    anio: 1989,
    genero: 'ficcion',
    copias: 3
  },
  {
    isbn: '9789561013704',
    titulo: 'El amor en los tiempos del cólera',
    autor: 'Gabriel García Márquez',
    anio: 1985,
    genero: 'ficcion',
    copias: 4
  },
  {
    isbn: '9789561015074',
    titulo: 'Hijo de ladrón',
    autor: 'Manuel Rojas',
    anio: 1951,
    genero: 'ficcion',
    copias: 2
  },
  {
    isbn: '9789561016446',
    titulo: 'La amortajada',
    autor: 'María Luisa Bombal',
    anio: 1938,
    genero: 'ficcion',
    copias: 4
  },
  {
    isbn: '9789561017818',
    titulo: 'Fundación',
    autor: 'Isaac Asimov',
    anio: 1951,
    genero: 'ciencia-ficcion',
    copias: 2
  },
  {
    isbn: '9789561019188',
    titulo: 'Dune',
    autor: 'Frank Herbert',
    anio: 1965,
    genero: 'ciencia-ficcion',
    copias: 2
  },
  {
    isbn: '9789561020559',
    titulo: 'Fahrenheit 451',
    autor: 'Ray Bradbury',
    anio: 1953,
    genero: 'ciencia-ficcion',
    copias: 2
  },
  {
    isbn: '9789561021921',
    titulo: '1984',
    autor: 'George Orwell',
    anio: 1949,
    genero: 'ciencia-ficcion',
    copias: 3
  },
  {
    isbn: '9789561023291',
    titulo: 'Un mundo feliz',
    autor: 'Aldous Huxley',
    anio: 1932,
    genero: 'ciencia-ficcion',
    copias: 3
  },
  {
    isbn: '9789561024663',
    titulo: 'La mano izquierda de la oscuridad',
    autor: 'Ursula K. Le Guin',
    anio: 1969,
    genero: 'ciencia-ficcion',
    copias: 2
  },
  {
    isbn: '9789561026032',
    titulo: 'El Hobbit',
    autor: 'J. R. R. Tolkien',
    anio: 1937,
    genero: 'fantasia',
    copias: 2
  },
  {
    isbn: '9789561027404',
    titulo: 'Un mago de Terramar',
    autor: 'Ursula K. Le Guin',
    anio: 1968,
    genero: 'fantasia',
    copias: 2
  },
  {
    isbn: '9789561028777',
    titulo: 'La historia interminable',
    autor: 'Michael Ende',
    anio: 1979,
    genero: 'fantasia',
    copias: 4
  },
  {
    isbn: '9789561030145',
    titulo: 'El nombre del viento',
    autor: 'Patrick Rothfuss',
    anio: 2007,
    genero: 'fantasia',
    copias: 3
  },
  {
    isbn: '9789561031517',
    titulo: 'Las crónicas de Narnia',
    autor: 'C. S. Lewis',
    anio: 1950,
    genero: 'fantasia',
    copias: 2
  },
  {
    isbn: '9789561032880',
    titulo: 'Asesinato en el Orient Express',
    autor: 'Agatha Christie',
    anio: 1934,
    genero: 'misterio',
    copias: 4
  },
  {
    isbn: '9789561034259',
    titulo: 'El nombre de la rosa',
    autor: 'Umberto Eco',
    anio: 1980,
    genero: 'misterio',
    copias: 2
  },
  {
    isbn: '9789561035621',
    titulo: 'Estudio en escarlata',
    autor: 'Arthur Conan Doyle',
    anio: 1887,
    genero: 'misterio',
    copias: 2
  },
  {
    isbn: '9789561036994',
    titulo: 'Diez negritos',
    autor: 'Agatha Christie',
    anio: 1939,
    genero: 'misterio',
    copias: 5
  },
  {
    isbn: '9789561038363',
    titulo: 'La sombra del viento',
    autor: 'Carlos Ruiz Zafón',
    anio: 2001,
    genero: 'misterio',
    copias: 5
  },
  {
    isbn: '9789561039735',
    titulo: 'El sabueso de los Baskerville',
    autor: 'Arthur Conan Doyle',
    anio: 1902,
    genero: 'misterio',
    copias: 4
  },
  {
    isbn: '9789561041103',
    titulo: 'Sapiens',
    autor: 'Yuval Noah Harari',
    anio: 2011,
    genero: 'historia',
    copias: 2
  },
  {
    isbn: '9789561042476',
    titulo: 'Armas, gérmenes y acero',
    autor: 'Jared Diamond',
    anio: 1997,
    genero: 'historia',
    copias: 4
  },
  {
    isbn: '9789561043848',
    titulo: 'Las venas abiertas de América Latina',
    autor: 'Eduardo Galeano',
    anio: 1971,
    genero: 'historia',
    copias: 4
  },
  {
    isbn: '9789561045217',
    titulo: 'Breve historia de Chile',
    autor: 'Gabriel Salazar',
    anio: 2010,
    genero: 'historia',
    copias: 3
  },
  {
    isbn: '9789561046580',
    titulo: 'Veinte poemas de amor y una canción desesperada',
    autor: 'Pablo Neruda',
    anio: 1924,
    genero: 'poesia',
    copias: 2
  },
  {
    isbn: '9789561047952',
    titulo: 'Desolación',
    autor: 'Gabriela Mistral',
    anio: 1922,
    genero: 'poesia',
    copias: 2
  },
  {
    isbn: '9789561049321',
    titulo: 'Altazor',
    autor: 'Vicente Huidobro',
    anio: 1931,
    genero: 'poesia',
    copias: 2
  },
  {
    isbn: '9789561050693',
    titulo: 'El principito',
    autor: 'Antoine de Saint-Exupéry',
    anio: 1943,
    genero: 'infantil',
    copias: 4
  },
  {
    isbn: '9789561052062',
    titulo: 'Papelucho',
    autor: 'Marcela Paz',
    anio: 1947,
    genero: 'infantil',
    copias: 2
  },
  {
    isbn: '9789561053434',
    titulo: 'Matilda',
    autor: 'Roald Dahl',
    anio: 1988,
    genero: 'infantil',
    copias: 3
  },
  {
    isbn: '9789561054806',
    titulo: 'Donde viven los monstruos',
    autor: 'Maurice Sendak',
    anio: 1963,
    genero: 'infantil',
    copias: 3
  }
]

export const usuarios = [
  {
    id: 'U001',
    nombre: 'Camila Rojas',
    email: 'camila.rojas@correo.cl',
    tipo: 'estudiante',
    fechaRegistro: '2025-02-01'
  },
  {
    id: 'U002',
    nombre: 'Matías Fuentes',
    email: 'matias.fuentes@correo.cl',
    tipo: 'docente',
    fechaRegistro: '2025-03-04'
  },
  {
    id: 'U003',
    nombre: 'Valentina Soto',
    email: 'valentina.soto@correo.cl',
    tipo: 'estudiante',
    fechaRegistro: '2025-04-07'
  },
  {
    id: 'U004',
    nombre: 'Benjamín Araya',
    email: 'benjamin.araya@correo.cl',
    tipo: 'vecino',
    fechaRegistro: '2025-05-10'
  },
  {
    id: 'U005',
    nombre: 'Florencia Muñoz',
    email: 'florencia.munoz@correo.cl',
    tipo: 'estudiante',
    fechaRegistro: '2025-06-13'
  },
  {
    id: 'U006',
    nombre: 'Tomás Herrera',
    email: 'tomas.herrera@correo.cl',
    tipo: 'docente',
    fechaRegistro: '2025-07-16'
  },
  {
    id: 'U007',
    nombre: 'Isidora Pizarro',
    email: 'isidora.pizarro@correo.cl',
    tipo: 'vecino',
    fechaRegistro: '2025-08-19'
  },
  {
    id: 'U008',
    nombre: 'Joaquín Contreras',
    email: 'joaquin.contreras@correo.cl',
    tipo: 'estudiante',
    fechaRegistro: '2025-09-22'
  },
  {
    id: 'U009',
    nombre: 'Antonia Silva',
    email: 'antonia.silva@correo.cl',
    tipo: 'vecino',
    fechaRegistro: '2025-10-25'
  },
  {
    id: 'U010',
    nombre: 'Vicente Morales',
    email: 'vicente.morales@correo.cl',
    tipo: 'estudiante',
    fechaRegistro: '2025-02-01'
  },
  {
    id: 'U011',
    nombre: 'Martina Espinoza',
    email: 'martina.espinoza@correo.cl',
    tipo: 'docente',
    fechaRegistro: '2025-03-04'
  },
  {
    id: 'U012',
    nombre: 'Diego Castillo',
    email: 'diego.castillo@correo.cl',
    tipo: 'vecino',
    fechaRegistro: '2025-04-07'
  }
]

// FechaDevuelto = null mientras el libro no se haya devuelto (préstamo vigente)
export const prestamos = [
  {
    id: 'P001',
    usuarioId: 'U001',
    isbn: '9789561054806',
    fechaPrestamo: '2026-12-09',
    fechaDevolucionPrevista: '2026-12-23',
    fechaDevuelto: null
  },
  {
    id: 'P002',
    usuarioId: 'U001',
    isbn: '9789561001374',
    fechaPrestamo: '2026-11-20',
    fechaDevolucionPrevista: '2026-12-04',
    fechaDevuelto: null
  },
  {
    id: 'P003',
    usuarioId: 'U001',
    isbn: '9789561012332',
    fechaPrestamo: '2026-11-27',
    fechaDevolucionPrevista: '2026-12-11',
    fechaDevuelto: null
  },
  {
    id: 'P004',
    usuarioId: 'U002',
    isbn: '9789561043848',
    fechaPrestamo: '2026-12-07',
    fechaDevolucionPrevista: '2026-12-21',
    fechaDevuelto: null
  },
  {
    id: 'P005',
    usuarioId: 'U002',
    isbn: '9789561036994',
    fechaPrestamo: '2026-11-30',
    fechaDevolucionPrevista: '2026-12-14',
    fechaDevuelto: null
  },
  {
    id: 'P006',
    usuarioId: 'U002',
    isbn: '9789561008229',
    fechaPrestamo: '2026-12-07',
    fechaDevolucionPrevista: '2026-12-21',
    fechaDevuelto: null
  },
  {
    id: 'P007',
    usuarioId: 'U002',
    isbn: '9789561039735',
    fechaPrestamo: '2026-11-24',
    fechaDevolucionPrevista: '2026-12-08',
    fechaDevuelto: null
  },
  {
    id: 'P008',
    usuarioId: 'U003',
    isbn: '9789561052062',
    fechaPrestamo: '2026-11-27',
    fechaDevolucionPrevista: '2026-12-11',
    fechaDevuelto: null
  },
  {
    id: 'P009',
    usuarioId: 'U003',
    isbn: '9789561023291',
    fechaPrestamo: '2026-12-11',
    fechaDevolucionPrevista: '2026-12-25',
    fechaDevuelto: null
  },
  {
    id: 'P010',
    usuarioId: 'U004',
    isbn: '9789561035621',
    fechaPrestamo: '2026-12-09',
    fechaDevolucionPrevista: '2026-12-23',
    fechaDevuelto: null
  },
  {
    id: 'P011',
    usuarioId: 'U005',
    isbn: '9789561034259',
    fechaPrestamo: '2026-11-20',
    fechaDevolucionPrevista: '2026-12-04',
    fechaDevuelto: null
  },
  {
    id: 'P012',
    usuarioId: 'U005',
    isbn: '9789561038363',
    fechaPrestamo: '2026-11-30',
    fechaDevolucionPrevista: '2026-12-14',
    fechaDevuelto: null
  },
  {
    id: 'P013',
    usuarioId: 'U005',
    isbn: '9789561045217',
    fechaPrestamo: '2026-11-30',
    fechaDevolucionPrevista: '2026-12-14',
    fechaDevuelto: null
  },
  {
    id: 'P014',
    usuarioId: 'U006',
    isbn: '9789561042476',
    fechaPrestamo: '2026-11-30',
    fechaDevolucionPrevista: '2026-12-14',
    fechaDevuelto: null
  },
  {
    id: 'P015',
    usuarioId: 'U006',
    isbn: '9789561006850',
    fechaPrestamo: '2026-11-24',
    fechaDevolucionPrevista: '2026-12-08',
    fechaDevuelto: null
  },
  {
    id: 'P016',
    usuarioId: 'U008',
    isbn: '9789561053434',
    fechaPrestamo: '2026-11-24',
    fechaDevolucionPrevista: '2026-12-08',
    fechaDevuelto: null
  },
  {
    id: 'P017',
    usuarioId: 'U008',
    isbn: '9789561028777',
    fechaPrestamo: '2026-12-09',
    fechaDevolucionPrevista: '2026-12-23',
    fechaDevuelto: null
  },
  {
    id: 'P018',
    usuarioId: 'U009',
    isbn: '9789561020559',
    fechaPrestamo: '2026-12-09',
    fechaDevolucionPrevista: '2026-12-23',
    fechaDevuelto: null
  },
  {
    id: 'P019',
    usuarioId: 'U010',
    isbn: '9789561015074',
    fechaPrestamo: '2026-12-02',
    fechaDevolucionPrevista: '2026-12-16',
    fechaDevuelto: null
  },
  {
    id: 'P020',
    usuarioId: 'U010',
    isbn: '9789561019188',
    fechaPrestamo: '2026-11-24',
    fechaDevolucionPrevista: '2026-12-08',
    fechaDevuelto: null
  },
  {
    id: 'P021',
    usuarioId: 'U010',
    isbn: '9789561041103',
    fechaPrestamo: '2026-12-09',
    fechaDevolucionPrevista: '2026-12-23',
    fechaDevuelto: null
  },
  {
    id: 'P022',
    usuarioId: 'U011',
    isbn: '9789561030145',
    fechaPrestamo: '2026-12-11',
    fechaDevolucionPrevista: '2026-12-25',
    fechaDevuelto: null
  },
  {
    id: 'P023',
    usuarioId: 'U011',
    isbn: '9789561021921',
    fechaPrestamo: '2026-12-02',
    fechaDevolucionPrevista: '2026-12-16',
    fechaDevuelto: null
  },
  {
    id: 'P024',
    usuarioId: 'U012',
    isbn: '9789561046580',
    fechaPrestamo: '2026-11-24',
    fechaDevolucionPrevista: '2026-12-08',
    fechaDevuelto: null
  },
  {
    id: 'P025',
    usuarioId: 'U005',
    isbn: '9789561001374',
    fechaPrestamo: '2026-11-26',
    fechaDevolucionPrevista: '2026-12-10',
    fechaDevuelto: null
  },
  {
    id: 'P026',
    usuarioId: 'U012',
    isbn: '9789561001374',
    fechaPrestamo: '2026-12-05',
    fechaDevolucionPrevista: '2026-12-19',
    fechaDevuelto: null
  },
  {
    id: 'P027',
    usuarioId: 'U008',
    isbn: '9789561002746',
    fechaPrestamo: '2026-10-19',
    fechaDevolucionPrevista: '2026-11-02',
    fechaDevuelto: '2026-10-29'
  },
  {
    id: 'P028',
    usuarioId: 'U002',
    isbn: '9789561054806',
    fechaPrestamo: '2026-10-04',
    fechaDevolucionPrevista: '2026-10-18',
    fechaDevuelto: '2026-10-11'
  },
  {
    id: 'P029',
    usuarioId: 'U005',
    isbn: '9789561019188',
    fechaPrestamo: '2026-11-03',
    fechaDevolucionPrevista: '2026-11-17',
    fechaDevuelto: '2026-11-13'
  },
  {
    id: 'P030',
    usuarioId: 'U007',
    isbn: '9789561035621',
    fechaPrestamo: '2026-10-04',
    fechaDevolucionPrevista: '2026-10-18',
    fechaDevuelto: '2026-10-11'
  },
  {
    id: 'P031',
    usuarioId: 'U008',
    isbn: '9789561015074',
    fechaPrestamo: '2026-10-04',
    fechaDevolucionPrevista: '2026-10-18',
    fechaDevuelto: '2026-10-17'
  },
  {
    id: 'P032',
    usuarioId: 'U007',
    isbn: '9789561012332',
    fechaPrestamo: '2026-09-14',
    fechaDevolucionPrevista: '2026-09-28',
    fechaDevuelto: '2026-09-27'
  },
  {
    id: 'P033',
    usuarioId: 'U006',
    isbn: '9789561036994',
    fechaPrestamo: '2026-10-04',
    fechaDevolucionPrevista: '2026-10-18',
    fechaDevuelto: '2026-10-14'
  },
  {
    id: 'P034',
    usuarioId: 'U002',
    isbn: '9789561013704',
    fechaPrestamo: '2026-11-03',
    fechaDevolucionPrevista: '2026-11-17',
    fechaDevuelto: '2026-11-13'
  },
  {
    id: 'P035',
    usuarioId: 'U011',
    isbn: '9789561020559',
    fechaPrestamo: '2026-11-03',
    fechaDevolucionPrevista: '2026-11-17',
    fechaDevuelto: '2026-11-10'
  },
  {
    id: 'P036',
    usuarioId: 'U010',
    isbn: '9789561043848',
    fechaPrestamo: '2026-11-03',
    fechaDevolucionPrevista: '2026-11-17',
    fechaDevuelto: '2026-11-16'
  },
  {
    id: 'P037',
    usuarioId: 'U001',
    isbn: '9789561026032',
    fechaPrestamo: '2026-11-03',
    fechaDevolucionPrevista: '2026-11-17',
    fechaDevuelto: '2026-11-19'
  },
  {
    id: 'P038',
    usuarioId: 'U006',
    isbn: '9789561047952',
    fechaPrestamo: '2026-09-14',
    fechaDevolucionPrevista: '2026-09-28',
    fechaDevuelto: '2026-09-27'
  },
  {
    id: 'P039',
    usuarioId: 'U012',
    isbn: '9789561012332',
    fechaPrestamo: '2026-09-14',
    fechaDevolucionPrevista: '2026-09-28',
    fechaDevuelto: '2026-09-21'
  },
  {
    id: 'P040',
    usuarioId: 'U011',
    isbn: '9789561041103',
    fechaPrestamo: '2026-09-14',
    fechaDevolucionPrevista: '2026-09-28',
    fechaDevuelto: '2026-09-30'
  }
]
