import { Router as expressRouter } from "express";
const router = expressRouter();


import pacRouter from './pacRoute';
import orgRouter from './orgRoute';
import medicaRouter from "./medicaRoute";
import docRouter from "./docRoute";
import usuRouter from "./usuRoute";
import intervRoute from "./intervRoute";
import resuRouter from "./resuRoute";
import { proteger } from "../middleware/auth";


router.use("/pac", proteger("user"), pacRouter);
router.use("/org", proteger("admin"), orgRouter);
router.use("/medica", proteger(), medicaRouter);
router.use("/doctor", proteger("admin"), docRouter);
router.use("/usuarios", usuRouter);
router.use("/interv", proteger("user"), intervRoute);
router.use("/resu", proteger("user"), resuRouter);

export default router;



































// auth routes

/*
// antes
const express = require('express');
const Paciente = require('../models/paciente');

// después
import express from 'express';
import Paciente from '../models/paciente';*/
