import chalk from "chalk";

export default async function fetchStats(packageName, config) {
  const packageData = await getPackageData(packageName, config);

  if (!packageData) {
    console.log(
      chalk.red(
        `Something went wrong!\nPlease check your internet connection...`,
      ),
    );
    process.exit(1);
  }

  if (!packageData[0]) {
    console.error(chalk.red(`Package named ${packageName} not found!`));
    process.exit(1);
  }

  const rowPromises = packageData.map(async (p) => {
    if (!p) {
      return;
    }

    try {
      const downloadDataResponse = await fetch(
        `https://api.npmjs.org/downloads/point/last-week/${p.package.name}`,
      );

      if (!downloadDataResponse.ok) {
        console.error(
          chalk.red(
            `${downloadDataResponse.status}: Can't fetch download stats for ${p.package.name}`,
          ),
        );
      }

      const downloadData = await downloadDataResponse.json();

      let repositoryData = { starsCount: "N/A", issuesCount: "N/A" };

      const scopedPackageName = p.package.name;
      const packageVersion = p.package.version;

      const repositoryUrl = p.package.links?.repository;

      if (repositoryUrl) {
        const urlWithoutExtention = repositoryUrl.split(".git")[0];
        const finalRepoUrlArray = urlWithoutExtention.split("/");
        const ownerName = finalRepoUrlArray[finalRepoUrlArray.length - 2];
        const repositoryName = finalRepoUrlArray[finalRepoUrlArray.length - 1];

        try {
          const repositoryDataResponse = await fetch(
            `https://api.github.com/repos/${ownerName}/${repositoryName}`,
            {
              headers: {
                Authorization: `Bearer ${config["githubToken"]}`,
              },
            },
          );

          if (!repositoryDataResponse.ok) {
            throw new Error(
              `Failed to fetch repository data from Github: ${repositoryDataResponse.status}`,
            );
          }

          const r = await repositoryDataResponse.json();
          repositoryData.starsCount = r.stargazers_count;
          repositoryData.issuesCount = r.open_issues_count;
        } catch (error) {
          console.error(chalk.red(error.message));
        }
      }

      return {
        package: scopedPackageName,
        version: packageVersion,
        stars: repositoryData.starsCount,
        issues: repositoryData.issuesCount,
        downloads: downloadData.downloads ? downloadData.downloads : "N/A",
      };
    } catch (error) {
      console.error(chalk.red(error.message));
    }
  });

  const rows = await Promise.all(rowPromises);
  return rows;
}

async function getPackageData(pkg, config) {
  const npmUrl = `https://registry.npmjs.org/-/v1/search?text=maintainer:${config["npmUsername"]}`;

  try {
    const allPackageDataResponse = await fetch(npmUrl);

    if (!allPackageDataResponse.ok) {
      throw new Error(
        `NPM package fetch failed: ${allPackageDataResponse.status}`,
      );
    }

    const allPackageData = await allPackageDataResponse.json();

    if (pkg) {
      const packageArray = allPackageData.objects;
      const requestedPackage = packageArray.find((p) =>
        p["package"].name.includes(pkg),
      );

      return [requestedPackage];
    }

    return allPackageData.objects;
  } catch (error) {
    console.error(chalk.red(error.message));
  }
}
