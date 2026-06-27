const express = require('express');
const { engine } = require('express-handlebars');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

const sequelize = require('./config/bd');
const Usuario = require('./models/Usuario.model');

app.get('/', (req, res) => {
    res.render('cadastrarUsuario');
});

async function conectarBD() {
    try {
        await sequelize.authenticate();
        console.log('Conexão com o banco estabelecida com sucesso!');

        await sequelize.sync();
        console.log('Banco sincronizado com sucesso!');
    } catch (erro) {
        console.error('Erro ao conectar:', erro);
    }
}

app.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
});

app.post('/usuarios', async (req, res) => {
    try {

        const { nome, email, idade } = req.body;

        await Usuario.create({
            nome,
            email,
            idade
        });

        res.redirect('/usuarios');

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao cadastrar usuário.");

    }
});

app.get('/usuarios', async (req, res) => {
    try {

        const usuarios = await Usuario.findAll();

        res.render('usuarios', {
            usuarios: usuarios.map(usuario => usuario.toJSON())
        });

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao listar usuários.");

    }
});

app.post('/usuarios/remover/:id', async (req, res) => {
    try {

        const usuario = await Usuario.findByPk(req.params.id);

        if (usuario) {
            await usuario.destroy();
        }

        res.redirect('/usuarios');

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao remover usuário.");

    }
});

app.get('/usuarios/editar/:id', async (req, res) => {
    try {

        const usuario = await Usuario.findByPk(req.params.id);

        if (!usuario) {
            return res.send("Usuário não encontrado.");
        }

        res.render('editarUsuario', {
            usuario: usuario.toJSON()
        });

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao abrir edição.");

    }
});

app.post('/usuarios/editar', async (req, res) => {
    try {

        const { id, nome, email, idade } = req.body;

        const usuario = await Usuario.findByPk(id);

        if (!usuario) {
            return res.send("Usuário não encontrado.");
        }

        usuario.nome = nome;
        usuario.email = email;
        usuario.idade = idade;

        await usuario.save();

        res.redirect('/usuarios');

    } catch (erro) {

        console.log(erro);
        res.send("Erro ao editar usuário.");

    }
});

conectarBD();