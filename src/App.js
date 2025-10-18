import { useState } from "react";
import "./App.css";

export default function App() {
  // State: store user inputs
  const [user1, setUser1] = useState("");
  const [user2, setUser2] = useState("");

  // State: store results
  const [profile1, setProfile1] = useState(null);
  const [profile2, setProfile2] = useState(null);
  const [repos1, setRepos1] = useState([]);
  const [repos2, setRepos2] = useState([]);

  // State: loading and error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function: Fetch user profile from GitHub API
  const fetchUserProfile = async (username) => {
    try {
      const response = await fetch(`https://api.github.com/users/${username}`);

      if (!response.ok) {
        throw new Error(`User "${username}" not found`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      throw err;
    }
  };

  // Function: Fetch user repositories
  const fetchUserRepos = async (username) => {
    try {
      const response = await fetch(
        `https://api.github.com/users/${username}/repos`
      );

      if (!response.ok) {
        throw new Error(`Could not fetch repos for "${username}"`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      throw err;
    }
  };

  // Function: Handle compare button click
  const handleCompare = async () => {
    // Reset states
    setError(null);
    setLoading(true);
    setProfile1(null);
    setProfile2(null);
    setRepos1([]);
    setRepos2([]);

    try {
      // Validate inputs
      if (!user1.trim() || !user2.trim()) {
        throw new Error("Please enter both usernames");
      }

      // Fetch both users in parallel
      const [profile1Data, profile2Data, repos1Data, repos2Data] =
        await Promise.all([
          fetchUserProfile(user1),
          fetchUserProfile(user2),
          fetchUserRepos(user1),
          fetchUserRepos(user2),
        ]);

      // Set states with fetched data
      setProfile1(profile1Data);
      setProfile2(profile2Data);
      setRepos1(repos1Data);
      setRepos2(repos2Data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper function: Calculate stats from repos
  const calculateStats = (repos) => {
    const totalStars = repos.reduce(
      (sum, repo) => sum + repo.stargazers_count,
      0
    );

    const languages = {};
    repos.forEach((repo) => {
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
    });

    const topLanguages = Object.entries(languages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([lang]) => lang);

    return {
      totalStars,
      topLanguages,
      repoCount: repos.length,
    };
  };

  // Get stats for both users
  const stats1 = repos1.length > 0 ? calculateStats(repos1) : null;
  const stats2 = repos2.length > 0 ? calculateStats(repos2) : null;

  return (
    <div className="container">
      <header className="header">
        <h1>🔍 GitHub Comparison Tool</h1>
        <p>Compare two GitHub profiles side-by-side</p>
      </header>

      {/* Search Section */}
      <section className="search-section">
        <div className="input-group">
          <input
            type="text"
            placeholder="Enter first GitHub username"
            value={user1}
            onChange={(e) => setUser1(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleCompare()}
          />
        </div>

        <div className="vs-divider">VS</div>

        <div className="input-group">
          <input
            type="text"
            placeholder="Enter second GitHub username"
            value={user2}
            onChange={(e) => setUser2(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleCompare()}
          />
        </div>

        <button
          className="compare-btn"
          onClick={handleCompare}
          disabled={loading}
        >
          {loading ? "Comparing..." : "Compare"}
        </button>
      </section>

      {/* Error Section */}
      {error && (
        <section className="error-section">
          <p className="error-message">❌ {error}</p>
        </section>
      )}

      {/* Loading Section */}
      {loading && (
        <section className="loading-section">
          <p>⏳ Loading profiles...</p>
        </section>
      )}

      {/* Results Section */}
      {!loading && profile1 && profile2 && (
        <section className="results-section">
          <div className="comparison-container">
            {/* Profile Card 1 */}
            <div className="profile-card">
              <img
                src={profile1.avatar_url}
                alt={profile1.login}
                className="avatar"
              />
              <h2>{profile1.name || profile1.login}</h2>
              <p className="username">@{profile1.login}</p>
              <p className="bio">{profile1.bio || "No bio"}</p>

              <div className="stats-grid">
                <div className="stat">
                  <span className="stat-label">Followers</span>
                  <span className="stat-value">{profile1.followers}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Public Repos</span>
                  <span className="stat-value">{profile1.public_repos}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Total Stars</span>
                  <span className="stat-value">{stats1?.totalStars || 0}</span>
                </div>
              </div>

              <div className="languages">
                <span className="lang-label">Top Languages:</span>
                <div className="lang-tags">
                  {stats1?.topLanguages.length > 0 ? (
                    stats1.topLanguages.map((lang) => (
                      <span key={lang} className="lang-tag">
                        {lang}
                      </span>
                    ))
                  ) : (
                    <span>No languages</span>
                  )}
                </div>
              </div>

              <a
                href={profile1.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-link"
              >
                View Profile →
              </a>
            </div>

            {/* Profile Card 2 */}
            <div className="profile-card">
              <img
                src={profile2.avatar_url}
                alt={profile2.login}
                className="avatar"
              />
              <h2>{profile2.name || profile2.login}</h2>
              <p className="username">@{profile2.login}</p>
              <p className="bio">{profile2.bio || "No bio"}</p>

              <div className="stats-grid">
                <div className="stat">
                  <span className="stat-label">Followers</span>
                  <span className="stat-value">{profile2.followers}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Public Repos</span>
                  <span className="stat-value">{profile2.public_repos}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Total Stars</span>
                  <span className="stat-value">{stats2?.totalStars || 0}</span>
                </div>
              </div>

              <div className="languages">
                <span className="lang-label">Top Languages:</span>
                <div className="lang-tags">
                  {stats2?.topLanguages.length > 0 ? (
                    stats2.topLanguages.map((lang) => (
                      <span key={lang} className="lang-tag">
                        {lang}
                      </span>
                    ))
                  ) : (
                    <span>No languages</span>
                  )}
                </div>
              </div>

              <a
                href={profile2.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-link"
              >
                View Profile →
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
