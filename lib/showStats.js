import Conf from "conf";
import table from "text-table";
import chalk from "chalk";
import fetchStats from "./fetchStats.js";

const conf = new Conf({ projectName: "statsy" });

export default async function showStats(packageName, options) {
  let config = conf.get();
  const credentials = Object.keys(config);

  if (credentials.length === 0) {
    console.error(
      chalk.red(
        `Credentials has not been set up.\n${chalk.white(`Run ${chalk.bold("statsy setup")} first...`)}`,
      ),
    );

    process.exit(1);
  }

  const rowsObjectArray = await fetchStats(packageName, config);

  const optionsArray = Object.keys(options);

  if (optionsArray.length === 0) {
    const rows = rowsObjectArray.map((row) => {
      return [row.package, row.version, row.stars, row.issues, row.downloads];
    });

    const t = table([
      ["Package", "Version", "Stars", "Issues", "Downloads"],
      ...rows,
    ]);
    console.log(t);
  } else {
    const headerRow = generateHeaderRow(optionsArray);

    const dataRows = rowsObjectArray.map((row) => {
      const r = [row.package];
      for (let i = 0; i < headerRow.length; i++) {
        const key = headerRow[i].toLowerCase();
        r.push(row[key]);
      }
      return r;
    });

    const t = table([["Package", ...headerRow], ...dataRows]);
    console.log(t);
  }
}

function generateHeaderRow(optionsArray) {
  const headerRow = optionsArray.map((option) => {
    return option.charAt(0).toUpperCase() + option.slice(1);
  });

  return headerRow;
}
