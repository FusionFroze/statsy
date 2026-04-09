# Statsy

Get basic stats about public NPM packages maintained by you, in your terminal.

## Installation

**Prerequisite:** Node.js v18+

<!-- **Install Globally:**
```shell
Publication to NPM registry is pending
``` -->

**For Local Development:**

After cloning the repo into your machine locally, run these -

```shell
$ npm install
```

```shell
$ npm link
```

## How to Use it

### Setting up

After installing, run -

```shell
$ statsy setup
```

This will open an input interface and ask for two things (both saved locally in your machine) -

- **_Your npm username_**
- **_Your personal Github Access token_**

(**Tip:** To know more about github access tokens [click here](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-personal-access-token-classic). Remember to select the _repo_ scope, otherwise the api will not be able to fetch info about your repository.)

### Viewing stats

**_statsy_** support four options, each showing a different stat. These are as follows -

```shell
Options:
  -v, --version    current version of the package
  -s, --stars      star count on the repository of the package on github
  -i, --issues     issue count on the repository of the package on github
  -d, --downloads  download count of the package from npm registry
  -h, --help       display help for command
```

You can run the command in four ways -

```shell
$ statsy
```

Shows all four stats for all packages maintained by you.

```shell
$ statsy -d -i
```

or

```shell
$ statsy -di
```

Shows only the download and issues count for all packages.

```shell
$ statsy examplePackage
```

Shows all stats for a single specified package (examplePackage).

```shell
$ statsy examplePackage -d
```

Shows only the download count for a single specified package.

### Reseting your credentials

To delete/reset your credentials, run -

```shell
$ statsy reset
```

You will be asked to give your confirmation once. Once confirmed, the action is irreversible.
