const express = require("express");
const axios = require("axios");
const Team = require("../models/Team");

const router = express.Router();

let currentTeam = [];

router.get("/", (req, res) => {
    res.render("index");
});

router.post("/search", async (req, res) => {
    try {
        const pokemonName = req.body.pokemon.toLowerCase();

        const response = await axios.get(
            `https://pokeapi.co/api/v2/pokemon/${pokemonName}`
        );

        const pokemon = {
            name: response.data.name,
            image: response.data.sprites.front_default,
            types: response.data.types.map(t => t.type.name),
            abilities: response.data.abilities.map(a => a.ability.name),
            hp: response.data.stats[0].base_stat,
            attack: response.data.stats[1].base_stat,
            defense: response.data.stats[2].base_stat
        };

        res.render("search", { pokemon, currentTeam });

    } catch (error) {
        res.send("Pokemon not found.");
    }
});

router.post("/add", (req, res) => {

    if (currentTeam.length >= 6) {
        return res.send("Team already has 6 Pokemon.");
    }

    const pokemonName = req.body.name;

    if (!currentTeam.includes(pokemonName)) {
        currentTeam.push(pokemonName);
    }

    res.redirect("/team");
});

router.get("/team", (req, res) => {
    res.render("team", { currentTeam });
});

router.post("/remove", (req, res) => {

    const pokemonName = req.body.name;

    currentTeam = currentTeam.filter(
        p => p !== pokemonName
    );

    res.redirect("/team");
});

router.post("/save-team", async (req, res) => {

    try {

        const { teamName, notes } = req.body;

        const newTeam = new Team({
            teamName,
            pokemon: currentTeam,
            notes
        });

        await newTeam.save();

        currentTeam = [];

        res.redirect("/teams");

    } catch (error) {
        res.send("Error saving team.");
    }
});

router.get("/teams", async (req, res) => {

    try {

        const teams = await Team.find().sort({ createdAt: -1 });

        res.render("savedTeams", { teams });

    } catch (error) {
        res.send("Error retrieving teams.");
    }
});

router.post("/delete-team/:id", async (req, res) => {
    try {
        await Team.findByIdAndDelete(req.params.id);
        res.redirect("/teams");
    } catch (err) {
        res.send("Error deleting team.");
    }
});

module.exports = router;