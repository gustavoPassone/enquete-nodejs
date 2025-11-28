import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();
const port = 3000;

// middlewares
app.use(cors()); // CORS - aceita requisições do frontend
app.use(express.json());

// config MySQL
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "root",
  database: "enquete_db",
};

// O Express vai servir os arquivos da pasta 'public'
app.use(express.static("public"));

// --- ROTAS API ---

// busca a contagem atual de votos no banco de dados
app.get("/api/votos", async (req, res) => {
  console.log("Recebida requisição GET /api/votos");

  try {
    const connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.execute(
      "SELECT opcao_nome, total_votos FROM tbl_votos"
    );
    await connection.end();

    // Retorna os dados como JSON
    res.json(rows);
  } catch (error) {
    console.error("Erro ao buscar votos:", error);
    res.status(500).json({ message: "Erro ao buscar votos." });
  }
});

// registra um voto para uma opção específica
app.post("/api/votar/:opcao", async (req, res) => {
  const opcao = req.params.opcao;
  console.log(`Recebido voto para: ${opcao}`);
  try {
    const connection = await mysql.createConnection(dbConfig);

    // Query para incrementar o voto
    const query =
      "UPDATE tbl_votos SET total_votos = total_votos + 1 WHERE opcao_nome = ?";
    const [result] = await connection.execute(query, [opcao]);
    await connection.end();

    if (result.affectedRows === 0) {
      // Se nenhuma linha foi afetada, a opção não existe
      return res.status(404).json({ message: "Opção de voto não encontrada." });
    }

    // Responde com sucesso
    res
      .status(200)
      .json({ message: `Voto para ${opcao} registrado com sucesso!` });
  } catch (error) {
    console.error(`Erro ao votar em ${opcao}:`, error);
    res.status(500).json({ message: "Erro ao registrar voto." });
  }
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);

  console.log(
    "Sirva o frontend abrindo http://localhost:3000 no seu navegador."
  );
});
