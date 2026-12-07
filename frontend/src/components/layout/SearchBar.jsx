function SearchBar({ query, onQueryChange }) {
  return (
    <form role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="form-label" htmlFor="recherche">Rechercher un livre</label>
      <input
        id="recherche"
        className="form-control"
        type="search"
        placeholder="Titre ou auteur"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </form>
  );
}

export default SearchBar;
