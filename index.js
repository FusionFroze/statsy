#! /usr/bin/env node

import { program } from "commander";
import showStats from "./lib/showStats.js";
import setup from "./commands/setup.js";

program
  .command("setup")
  .description("setup your credentials for fetching package information")
  .action(setup);

program
  .argument("[package_name]", "name of the package", "all")
  .option("-v, --version", "current version of the package")
  .option(
    "-s, --stars",
    "star count on the repository of the package on github",
  )
  .option(
    "-i, --issues",
    "issue count on the repository of the package on github",
  )
  .option("-d, --downloads", "download count of the package from npm registry")
  .addHelpText(
    "after",
    `\nExample usage:
  statsy\t(all packages, all stats)
  statsy --downloads\t(only download count for all packages)
  statsy example\t(all stats only for package named 'example')
  statsy example --downloads\t(only download count for package named 'example')`,
  )
  .action((package_name, options) => {
    showStats(package_name, options);
  });

program.parse();
