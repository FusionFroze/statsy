import Conf from "conf";
import table from "text-table";
import chalk from "chalk";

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

  async function getData() {
    const npmUrl = `https://registry.npmjs.org/-/v1/search?text=maintainer:${config["npmUsername"]}`;

    const allPackageDataResponse = await fetch(npmUrl);
    const packageData = await allPackageDataResponse.json();

    const rowPromises = packageData.objects.map(async (p) => {
      const downloadDataResponse = await fetch(
        `https://api.npmjs.org/downloads/point/last-week/${p.package.name}`,
      );
      const downloadData = await downloadDataResponse.json();

      let repositoryData = { starsCount: "N/A", issuesCount: "N/A" };

      const scopedPackageName = p.package.name;
      const packageVersion = p.package.version;
      const packageNameSplitArray = scopedPackageName.split("/");
      const pkgName = packageNameSplitArray[packageNameSplitArray.length - 1];

      const repositoryUrl = p.package.links?.repository;

      if (repositoryUrl) {
        const repositoryDataResponse = await fetch(
          `https://api.github.com/repos/${config["githubUsername"]}/${pkgName}`,
          {
            headers: {
              Authorization: `Bearer ${config["githubToken"]}`,
            },
          },
        );

        const r = await repositoryDataResponse.json();
        repositoryData.starsCount = r.stargazers_count;
        repositoryData.issuesCount = r.open_issues_count;
      }

      return {
        package: scopedPackageName,
        version: packageVersion,
        stars: repositoryData.starsCount,
        issues: repositoryData.issuesCount,
        downloads: downloadData.downloads,
      };
    });

    const rows = await Promise.all(rowPromises);
    return rows;
  }

  const rowsObject = await getData();

  if (packageName === "all") {
    const optionsArray = Object.keys(options);

    if (optionsArray.length === 0) {
      const rows = rowsObject.map((row) => {
        return [row.package, row.version, row.stars, row.issues, row.downloads];
      });

      const t = table([
        ["Package", "Version", "Stars", "Issues", "Downloads"],
        ...rows,
      ]);
      console.log(t);
    } else {
      const headerRow = optionsArray.map((option) => {
        return option.charAt(0).toUpperCase() + option.slice(1);
      });

      const dataRows = rowsObject.map((row) => {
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
  } else {
    const requestedPackage = rowsObject.find((row) =>
      row["package"].includes(packageName),
    );

    const optionsArray = Object.keys(options);

    if (optionsArray.length === 0) {
      const row = [
        requestedPackage.package,
        requestedPackage.version,
        requestedPackage.stars,
        requestedPackage.issues,
        requestedPackage.downloads,
      ];

      const t = table([
        ["Package", "Version", "Stars", "Issues", "Downloads"],
        row,
      ]);
      console.log(t);
    } else {
      const headerRow = optionsArray.map((option) => {
        return option.charAt(0).toUpperCase() + option.slice(1);
      });

      const dataRow = [requestedPackage.package];
      optionsArray.forEach((option) => {
        dataRow.push(requestedPackage[option]);
      });

      const t = table([["Package", ...headerRow], dataRow]);
      console.log(t);
    }
  }
}
