function SearchBar({ query, onQueryChange }) {
  const handleSubmit = (event) => {
    event.preventDefault(); // la recherche est déjà appliquée à la frappe
  };

  return (
    <form className="navbar-search d-flex w-100 my-2 my-md-0 mx-md-3 gap-2" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        placeholder="Rechercher par titre ou auteur..."
        aria-label="Rechercher par titre ou auteur"
        className="form-control"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <button className="btn btn-warning flex-shrink-0" type="submit" aria-label="Rechercher">🔍</button>
    </form>
  );
}

export default SearchBar;
