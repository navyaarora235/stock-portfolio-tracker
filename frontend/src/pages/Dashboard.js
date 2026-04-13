import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [error, setError] = useState("");

  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");

      const summaryResponse = await API.get("/portfolio/summary", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const stocksResponse = await API.get("/portfolio", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSummary(summaryResponse.data);
      setStocks(stocksResponse.data);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load dashboard");
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleAddStock = async () => {
    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/portfolio/add",
        {
          symbol,
          quantity: Number(quantity),
          buyPrice: Number(buyPrice),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSymbol("");
      setQuantity("");
      setBuyPrice("");
      setError("");

      fetchDashboardData();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add stock");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <h1 style={styles.title}>Dashboard</h1>
        <button onClick={handleLogout} style={styles.logoutButton}>
          Logout
        </button>
      </div>

      <p>Welcome to your Stock Portfolio Tracker</p>

      {error && <p style={styles.error}>{error}</p>}

      {summary && (
        <div className="summary-card">
          <h2>Portfolio Summary</h2>
          <p>Total Stocks: {summary.totalStocks}</p>
          <p>Total Invested: {summary.totalInvested}</p>
          <p>Current Value: {summary.currentValue}</p>
          <p>Profit / Loss: {summary.profitLoss}</p>
        </div>
      )}

      <div style={styles.form}>
        <h2>Add Stock</h2>

        <input
          placeholder="Symbol (e.g. AAPL)"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          style={styles.input}
        />

        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          style={styles.input}
        />

        <input
          type="number"
          placeholder="Buy Price"
          value={buyPrice}
          onChange={(e) => setBuyPrice(e.target.value)}
          style={styles.input}
        />

        <button onClick={handleAddStock} style={styles.button}>
          Add Stock
        </button>
      </div>

      <div className="table-container">
        <h2>Your Stocks</h2>

        {stocks.length > 0 ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Symbol</th>
                <th style={styles.th}>Quantity</th>
                <th style={styles.th}>Buy Price</th>
                <th style={styles.th}>Current Price</th>
                <th style={styles.th}>Invested</th>
                <th style={styles.th}>Current Value</th>
                <th style={styles.th}>Profit/Loss</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((stock) => (
                <tr key={stock._id}>
                  <td style={styles.td}>{stock.symbol}</td>
                  <td style={styles.td}>{stock.quantity}</td>
                  <td style={styles.td}>{stock.buyPrice}</td>
                  <td style={styles.td}>{stock.currentPrice}</td>
                  <td style={styles.td}>{stock.investedAmount}</td>
                  <td style={styles.td}>{stock.currentValue}</td>
                  <td style={{
  color: stock.profitLoss >= 0 ? "green" : "red",
  fontWeight: "bold"
}}>
  {stock.profitLoss}
</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No stocks in portfolio</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f5f5f5",
    padding: "40px",
    textAlign: "center",
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: "1200px",
    margin: "0 auto 20px auto",
  },
  title: {
    margin: 0,
  },
  logoutButton: {
    padding: "10px 16px",
    backgroundColor: "#c62828",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
  },
  card: {
    maxWidth: "400px",
    margin: "30px auto",
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  },
  form: {
    maxWidth: "400px",
    margin: "30px auto",
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  input: {
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "16px",
  },
  button: {
    padding: "10px",
    backgroundColor: "#222",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "16px",
  },
  tableContainer: {
    marginTop: "40px",
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
  },
  th: {
    border: "1px solid #ddd",
    padding: "12px",
    backgroundColor: "#222",
    color: "#fff",
  },
  td: {
    border: "1px solid #ddd",
    padding: "12px",
  },
  error: {
    color: "red",
  },
};

export default Dashboard;