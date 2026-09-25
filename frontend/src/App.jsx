import { useCallback, useEffect, useState } from "react";
import { Web3 } from "web3";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./contract";

const GANACHE_CHAIN_ID = "1337";

function App() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const [queries, setQueries] = useState([]);
  const [loadingQueries, setLoadingQueries] = useState(false);

  const [queryText, setQueryText] = useState("");
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [txHash, setTxHash] = useState("");

  const [isFaculty, setIsFaculty] = useState(false);

  const [answerInputs, setAnswerInputs] = useState({});
  const [resolvingId, setResolvingId] = useState(null);

  // --------------------------------------------------
  // Web3 helper
  // --------------------------------------------------
  const getWeb3 = useCallback(() => {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    return new Web3(window.ethereum);
  }, []);

  // --------------------------------------------------
  // Read faculty status
  // --------------------------------------------------
  const checkFacultyStatus = useCallback(
    async (walletAddress) => {
      try {
        const web3 = getWeb3();

        const contract = new web3.eth.Contract(
          CONTRACT_ABI,
          CONTRACT_ADDRESS
        );

        const result = await contract.methods
          .isFaculty(walletAddress)
          .call();

        setIsFaculty(Boolean(result));
      } catch (error) {
        console.error("Faculty check failed:", error);
        setIsFaculty(false);
      }
    },
    [getWeb3]
  );

  // --------------------------------------------------
  // Load queries from blockchain
  // --------------------------------------------------
  const loadQueries = useCallback(async () => {
    if (!window.ethereum) {
      return;
    }

    try {
      setLoadingQueries(true);

      const web3 = getWeb3();

      const contract = new web3.eth.Contract(
        CONTRACT_ABI,
        CONTRACT_ADDRESS
      );

      const count = await contract.methods
        .getQueryCount()
        .call();

      const total = Number(count);
      const loadedQueries = [];

      for (let i = 1; i <= total; i++) {
        const result = await contract.methods
          .getQuery(i)
          .call();

        loadedQueries.push({
          id: Number(result[0]),
          creator: result[1],
          text: result[2],
          createdAt: Number(result[3]),
          status: Number(result[4]),
          answer: result[5],
          resolver: result[6],
          resolvedAt: Number(result[7]),
        });
      }

      setQueries(loadedQueries);
    } catch (error) {
      console.error("Failed to load queries:", error);

      setStatusMessage(
        error?.message ||
          "Failed to read queries from blockchain."
      );
    } finally {
      setLoadingQueries(false);
    }
  }, [getWeb3]);

  // --------------------------------------------------
  // Connect MetaMask
  // --------------------------------------------------
  const connectWallet = useCallback(async () => {
    try {
      if (!window.ethereum) {
        setStatusMessage(
          "MetaMask is not installed."
        );
        return;
      }

      const web3 = getWeb3();

      const accounts =
        await window.ethereum.request({
          method: "eth_requestAccounts",
        });

      if (!accounts || accounts.length === 0) {
        setStatusMessage(
          "No MetaMask account selected."
        );
        return;
      }

      const currentAccount = accounts[0];

      const currentChainId =
        await web3.eth.getChainId();

      setAccount(currentAccount);
      setChainId(currentChainId.toString());

      if (
        currentChainId.toString() !==
        GANACHE_CHAIN_ID
      ) {
        setStatusMessage(
          `Wrong network. Please switch to Ganache Local (Chain ID ${GANACHE_CHAIN_ID}).`
        );
        return;
      }

      await checkFacultyStatus(currentAccount);
      await loadQueries();

      setStatusMessage(
        "Connected to Ganache Local."
      );
    } catch (error) {
      console.error("Connection error:", error);

      setStatusMessage(
        error?.message ||
          "Failed to connect MetaMask."
      );
    }
  }, [
    getWeb3,
    checkFacultyStatus,
    loadQueries,
  ]);

  // --------------------------------------------------
  // Restore wallet connection on page load
  // --------------------------------------------------
  useEffect(() => {
    const restoreConnection = async () => {
      try {
        if (!window.ethereum) {
          return;
        }

        const web3 = getWeb3();

        const accounts =
          await web3.eth.getAccounts();

        if (!accounts || accounts.length === 0) {
          return;
        }

        const currentAccount = accounts[0];

        const currentChainId =
          await web3.eth.getChainId();

        setAccount(currentAccount);
        setChainId(
          currentChainId.toString()
        );

        if (
          currentChainId.toString() ===
          GANACHE_CHAIN_ID
        ) {
          await checkFacultyStatus(
            currentAccount
          );

          await loadQueries();

          setStatusMessage(
            "Connected to Ganache Local."
          );
        }
      } catch (error) {
        console.error(
          "Restore connection failed:",
          error
        );
      }
    };

    restoreConnection();
  }, [
    getWeb3,
    checkFacultyStatus,
    loadQueries,
  ]);

  // --------------------------------------------------
  // MetaMask account/network listeners
  // --------------------------------------------------
  useEffect(() => {
    if (!window.ethereum) {
      return;
    }

    const handleAccountsChanged =
      async (accounts) => {
        if (
          !accounts ||
          accounts.length === 0
        ) {
          setAccount("");
          setChainId("");
          setIsFaculty(false);
          setQueries([]);
          setStatusMessage(
            "MetaMask disconnected."
          );
          return;
        }

        const newAccount = accounts[0];

        setAccount(newAccount);

        try {
          const web3 = getWeb3();

          const currentChainId =
            await web3.eth.getChainId();

          setChainId(
            currentChainId.toString()
          );

          if (
            currentChainId.toString() ===
            GANACHE_CHAIN_ID
          ) {
            await checkFacultyStatus(
              newAccount
            );

            await loadQueries();

            setStatusMessage(
              "Account changed. Connected to Ganache Local."
            );
          }
        } catch (error) {
          console.error(error);
        }
      };

    const handleChainChanged =
      async (hexChainId) => {
        const numericChainId =
          parseInt(hexChainId, 16).toString();

        setChainId(numericChainId);

        if (
          numericChainId !==
          GANACHE_CHAIN_ID
        ) {
          setIsFaculty(false);

          setStatusMessage(
            `Wrong network. Please switch to Ganache Local.`
          );

          return;
        }

        try {
          if (account) {
            await checkFacultyStatus(
              account
            );
          }

          await loadQueries();

          setStatusMessage(
            "Connected to Ganache Local."
          );
        } catch (error) {
          console.error(error);
        }
      };

    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );

    window.ethereum.on(
      "chainChanged",
      handleChainChanged
    );

    return () => {
      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );

      window.ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
  }, [
    account,
    getWeb3,
    checkFacultyStatus,
    loadQueries,
  ]);

  // --------------------------------------------------
  // Submit a new query
  // --------------------------------------------------
  const submitQuery = async () => {
    try {
      if (!account) {
        setStatusMessage(
          "Connect MetaMask first."
        );
        return;
      }

      if (
        chainId !== GANACHE_CHAIN_ID
      ) {
        setStatusMessage(
          "Please switch to Ganache Local."
        );
        return;
      }

      if (!queryText.trim()) {
        setStatusMessage(
          "Please enter a query."
        );
        return;
      }

      const web3 = getWeb3();

      const contract =
        new web3.eth.Contract(
          CONTRACT_ABI,
          CONTRACT_ADDRESS
        );

      setSubmittingQuery(true);
      setTxHash("");

      setStatusMessage(
        "Waiting for MetaMask confirmation..."
      );

      const receipt =
        await contract.methods
          .createQuery(
            queryText.trim()
          )
          .send({
            from: account,
          });

      setTxHash(
        receipt.transactionHash
      );

      setQueryText("");

      setStatusMessage(
        "Query successfully submitted."
      );

      await loadQueries();
    } catch (error) {
      console.error(
        "Query submission failed:",
        error
      );

      setStatusMessage(
        error?.message ||
          "Query submission failed."
      );
    } finally {
      setSubmittingQuery(false);
    }
  };

  // --------------------------------------------------
  // Update answer input
  // --------------------------------------------------
  const updateAnswer = (
    queryId,
    value
  ) => {
    setAnswerInputs((previous) => ({
      ...previous,
      [queryId]: value,
    }));
  };

  // --------------------------------------------------
  // Resolve query
  // --------------------------------------------------
  const resolveQuery = async (
    queryId
  ) => {
    try {
      const answer =
        answerInputs[queryId]?.trim();

      if (!answer) {
        setStatusMessage(
          "Please enter an answer."
        );
        return;
      }

      if (!isFaculty) {
        setStatusMessage(
          "Only faculty can resolve queries."
        );
        return;
      }

      const web3 = getWeb3();

      const contract =
        new web3.eth.Contract(
          CONTRACT_ABI,
          CONTRACT_ADDRESS
        );

      setResolvingId(queryId);

      setStatusMessage(
        "Waiting for faculty confirmation in MetaMask..."
      );

      const receipt =
        await contract.methods
          .resolveQuery(
            queryId,
            answer
          )
          .send({
            from: account,
          });

      console.log(
        "Resolution transaction:",
        receipt
      );

      setAnswerInputs(
        (previous) => ({
          ...previous,
          [queryId]: "",
        })
      );

      setStatusMessage(
        `Query #${queryId} resolved successfully.`
      );

      await loadQueries();
    } catch (error) {
      console.error(
        "Resolution failed:",
        error
      );

      setStatusMessage(
        error?.message ||
          "Failed to resolve query."
      );
    } finally {
      setResolvingId(null);
    }
  };

  // --------------------------------------------------
  // Format timestamps
  // --------------------------------------------------
  const formatDate = (
    timestamp
  ) => {
    if (!timestamp) {
      return "Not available";
    }

    return new Date(
      timestamp * 1000
    ).toLocaleString();
  };

  // --------------------------------------------------
  // Short wallet address
  // --------------------------------------------------
  const shortenAddress = (
    address
  ) => {
    if (!address) {
      return "";
    }

    return `${address.slice(
      0,
      6
    )}...${address.slice(-4)}`;
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0f172a, #111827)",
        color: "#ffffff",
        padding: "40px 20px",
        boxSizing: "border-box",
        fontFamily:
          "Inter, Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "30px",
          }}
        >
          <h1
            style={{
              marginBottom: "8px",
              fontSize: "44px",
            }}
          >
            QueryChain
          </h1>

          <p
            style={{
              color: "#94a3b8",
              margin: 0,
              fontSize: "17px",
            }}
          >
            Blockchain-Based Query
            Resolution System
          </p>
        </div>

        {/* Main card */}
        <div
          style={{
            background: "#1e293b",
            borderRadius: "20px",
            padding: "30px",
            boxShadow:
              "0 25px 60px rgba(0,0,0,0.35)",
          }}
        >
          {/* Wallet */}
          {!account ? (
            <button
              onClick={connectWallet}
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "10px",
                border: "none",
                background: "#6366f1",
                color: "#fff",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Connect MetaMask
            </button>
          ) : (
            <div
              style={{
                background: "#0f172a",
                padding: "20px",
                borderRadius: "12px",
              }}
            >
              <div
                style={{
                  fontWeight: "700",
                  marginBottom: "8px",
                }}
              >
                Wallet
              </div>

              <div
                style={{
                  wordBreak: "break-all",
                  color: "#93c5fd",
                }}
              >
                {account}
              </div>

              <div
                style={{
                  marginTop: "12px",
                }}
              >
                <strong>
                  Chain ID:
                </strong>{" "}
                {chainId}
              </div>

              <div
                style={{
                  marginTop: "8px",
                  color:
                    chainId ===
                    GANACHE_CHAIN_ID
                      ? "#4ade80"
                      : "#f87171",
                }}
              >
                {statusMessage}
              </div>

              {isFaculty && (
                <div
                  style={{
                    display:
                      "inline-block",
                    marginTop: "12px",
                    padding:
                      "6px 10px",
                    borderRadius: "20px",
                    background:
                      "#14532d",
                    color: "#86efac",
                    fontSize: "13px",
                    fontWeight: "700",
                  }}
                >
                  FACULTY ACCESS
                </div>
              )}
            </div>
          )}

          {account && (
            <>
              {/* Student section */}
              <div
                style={{
                  marginTop: "35px",
                }}
              >
                <h2>
                  Raise a Query
                </h2>

                <textarea
                  value={queryText}
                  onChange={(event) =>
                    setQueryText(
                      event.target
                        .value
                    )
                  }
                  placeholder="Enter your query..."
                  rows={5}
                  disabled={
                    submittingQuery
                  }
                  style={{
                    width: "100%",
                    boxSizing:
                      "border-box",
                    padding: "14px",
                    borderRadius:
                      "10px",
                    border:
                      "1px solid #475569",
                    background:
                      "#0f172a",
                    color: "#fff",
                    fontSize: "15px",
                    resize:
                      "vertical",
                  }}
                />

                <button
                  onClick={
                    submitQuery
                  }
                  disabled={
                    submittingQuery
                  }
                  style={{
                    width: "100%",
                    marginTop: "15px",
                    padding: "15px",
                    borderRadius:
                      "10px",
                    border: "none",
                    background:
                      submittingQuery
                        ? "#64748b"
                        : "#6366f1",
                    color: "#fff",
                    fontSize: "16px",
                    fontWeight: "700",
                    cursor:
                      submittingQuery
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {submittingQuery
                    ? "Waiting for confirmation..."
                    : "Submit Query"}
                </button>
              </div>

              {/* Transaction */}
              {txHash && (
                <div
                  style={{
                    marginTop: "20px",
                    padding: "18px",
                    background:
                      "#0f172a",
                    borderRadius: "10px",
                  }}
                >
                  <strong>
                    Latest Transaction
                  </strong>

                  <div
                    style={{
                      marginTop:
                        "10px",
                      wordBreak:
                        "break-all",
                      color:
                        "#93c5fd",
                      fontSize:
                        "13px",
                    }}
                  >
                    {txHash}
                  </div>
                </div>
              )}

              {/* Query history */}
              <div
                style={{
                  marginTop: "40px",
                }}
              >
                <div
                  style={{
                    display:
                      "flex",
                    justifyContent:
                      "space-between",
                    alignItems:
                      "center",
                  }}
                >
                  <h2
                    style={{
                      margin: 0,
                    }}
                  >
                    Query History
                  </h2>

                  <button
                    onClick={
                      loadQueries
                    }
                    disabled={
                      loadingQueries
                    }
                    style={{
                      padding:
                        "8px 14px",
                      borderRadius:
                        "8px",
                      border:
                        "1px solid #475569",
                      background:
                        "#0f172a",
                      color: "#fff",
                      cursor:
                        "pointer",
                    }}
                  >
                    {loadingQueries
                      ? "Loading..."
                      : "Refresh"}
                  </button>
                </div>

                {queries.length ===
                  0 &&
                  !loadingQueries && (
                    <div
                      style={{
                        marginTop:
                          "20px",
                        padding:
                          "20px",
                        borderRadius:
                          "10px",
                        background:
                          "#0f172a",
                        color:
                          "#94a3b8",
                        textAlign:
                          "center",
                      }}
                    >
                      No queries found
                      on the blockchain.
                    </div>
                  )}

                {queries.map(
                  (query) => {
                    const open =
                      query.status ===
                      0;

                    return (
                      <div
                        key={
                          query.id
                        }
                        style={{
                          marginTop:
                            "18px",
                          padding:
                            "20px",
                          background:
                            "#0f172a",
                          borderRadius:
                            "12px",
                          border:
                            "1px solid #334155",
                        }}
                      >
                        {/* Query header */}
                        <div
                          style={{
                            display:
                              "flex",
                            justifyContent:
                              "space-between",
                            alignItems:
                              "center",
                            gap: "15px",
                          }}
                        >
                          <strong
                            style={{
                              fontSize:
                                "18px",
                            }}
                          >
                            Query #
                            {
                              query.id
                            }
                          </strong>

                          <span
                            style={{
                              padding:
                                "6px 10px",
                              borderRadius:
                                "20px",
                              fontSize:
                                "12px",
                              fontWeight:
                                "700",
                              background:
                                open
                                  ? "#451a03"
                                  : "#14532d",
                              color:
                                open
                                  ? "#fbbf24"
                                  : "#86efac",
                            }}
                          >
                            {open
                              ? "OPEN"
                              : "RESOLVED"}
                          </span>
                        </div>

                        {/* Question */}
                        <p
                          style={{
                            marginTop:
                              "16px",
                            fontSize:
                              "16px",
                            lineHeight:
                              "1.6",
                          }}
                        >
                          {
                            query.text
                          }
                        </p>

                        {/* Creator */}
                        <p
                          style={{
                            fontSize:
                              "12px",
                            color:
                              "#94a3b8",
                            wordBreak:
                              "break-all",
                          }}
                        >
                          Creator:{" "}
                          {
                            query.creator
                          }
                        </p>

                        <p
                          style={{
                            fontSize:
                              "12px",
                            color:
                              "#94a3b8",
                          }}
                        >
                          Created:{" "}
                          {formatDate(
                            query.createdAt
                          )}
                        </p>

                        {/* Answer */}
                        {!open && (
                          <div
                            style={{
                              marginTop:
                                "20px",
                              padding:
                                "16px",
                              borderRadius:
                                "10px",
                              background:
                                "#172554",
                            }}
                          >
                            <div
                              style={{
                                color:
                                  "#93c5fd",
                                fontWeight:
                                  "700",
                                marginBottom:
                                  "8px",
                              }}
                            >
                              Faculty
                              Answer
                            </div>

                            <div
                              style={{
                                lineHeight:
                                  "1.6",
                              }}
                            >
                              {
                                query.answer
                              }
                            </div>

                            <div
                              style={{
                                marginTop:
                                  "12px",
                                fontSize:
                                  "12px",
                                color:
                                  "#94a3b8",
                                wordBreak:
                                  "break-all",
                              }}
                            >
                              Resolved by:{" "}
                              {
                                query.resolver
                              }
                            </div>

                            <div
                              style={{
                                marginTop:
                                  "6px",
                                fontSize:
                                  "12px",
                                color:
                                  "#94a3b8",
                              }}
                            >
                              Resolved:{" "}
                              {formatDate(
                                query.resolvedAt
                              )}
                            </div>
                          </div>
                        )}

                        {/* Faculty controls */}
                        {isFaculty &&
                          open && (
                            <div
                              style={{
                                marginTop:
                                  "20px",
                                padding:
                                  "16px",
                                borderRadius:
                                  "10px",
                                background:
                                  "#1e293b",
                                border:
                                  "1px solid #475569",
                              }}
                            >
                              <div
                                style={{
                                  fontWeight:
                                    "700",
                                  marginBottom:
                                    "10px",
                                }}
                              >
                                Faculty
                                Resolution
                              </div>

                              <textarea
                                value={
                                  answerInputs[
                                    query.id
                                  ] ||
                                  ""
                                }
                                onChange={(
                                  event
                                ) =>
                                  updateAnswer(
                                    query.id,
                                    event
                                      .target
                                      .value
                                  )
                                }
                                placeholder="Enter your answer..."
                                rows={
                                  4
                                }
                                style={{
                                  width:
                                    "100%",
                                  boxSizing:
                                    "border-box",
                                  padding:
                                    "12px",
                                  borderRadius:
                                    "10px",
                                  border:
                                    "1px solid #475569",
                                  background:
                                    "#0f172a",
                                  color:
                                    "#fff",
                                  resize:
                                    "vertical",
                                }}
                              />

                              <button
                                onClick={() =>
                                  resolveQuery(
                                    query.id
                                  )
                                }
                                disabled={
                                  resolvingId ===
                                  query.id
                                }
                                style={{
                                  width:
                                    "100%",
                                  marginTop:
                                    "12px",
                                  padding:
                                    "13px",
                                  borderRadius:
                                    "10px",
                                  border:
                                    "none",
                                  background:
                                    resolvingId ===
                                    query.id
                                      ? "#64748b"
                                      : "#16a34a",
                                  color:
                                    "#fff",
                                  fontWeight:
                                    "700",
                                  cursor:
                                    "pointer",
                                }}
                              >
                                {resolvingId ===
                                query.id
                                  ? "Waiting for confirmation..."
                                  : "Resolve Query"}
                              </button>
                            </div>
                          )}
                      </div>
                    );
                  }
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            marginTop: "25px",
            color: "#64748b",
            fontSize: "13px",
          }}
        >
          QueryChain • Ganache Local •
          Chain ID 1337
        </div>
      </div>
    </div>
  );
}

export default App;