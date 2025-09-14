#!/usr/bin/env node

const { execSync, spawnSync } = require("child_process");
const path = require("path");
const prompts = require("prompts");
const ora = require("ora");
const chalk = require("chalk");
const figlet = require("figlet");

// Show ASCII Banner
console.log(
  chalk.yellow(
    figlet.textSync("WIZARD", {
      horizontalLayout: "default",
      verticalLayout: "default",
    })
  )
);

console.log(chalk.gray("🚀 A sleek CLI to scaffold Vite + Tailwind projects\n"));

(async () => {
  // Ask user for project config
  const response = await prompts([
    {
      type: "text",
      name: "projectName",
      message: "Project name:",
      initial: "my-app",
    },
    {
      type: "select",
      name: "template",
      message: "Select project type:",
      choices: [
        { title: "Vanilla JS", value: "vanilla" },
        { title: "Vanilla + TypeScript", value: "vanilla-ts" },
        { title: "React", value: "react" },
        { title: "React + TypeScript", value: "react-ts" },
      ],
    },
    // {
    //   type: "toggle",
    //   name: "useTailwind",
    //   message: "Include Tailwind CSS?",
    //   initial: true,
    //   active: "yes",
    //   inactive: "no",
    // },
    {
      type: "toggle",
      name: "gitInit",
      message: "Initialize a Git repository?",
      initial: true,
      active: "yes",
      inactive: "no",
    },
  ]);

  const { projectName, template, useTailwind, gitInit } = response;
  const projectPath = path.join(process.cwd(), projectName);

  // Step 1: Create Vite project
  const createSpinner = ora("Creating Vite project...").start();
  try {
    execSync(`npx create-vite@latest ${projectName} --template ${template}`, {
      stdio: "inherit",
    });
    createSpinner.succeed("Vite project created.");
  } catch (err) {
    createSpinner.fail("Failed to create Vite project.");
    console.error(chalk.red(err.message));
    process.exit(1);
  }

  // Change into the project directory
  process.chdir(projectPath);

//   // Step 2: Tailwind Setup (if selected)
// if (useTailwind) {
//   const tailwindSpinner = ora("Installing Tailwind CSS...").start();
//   try {
//     execSync("npm install -D tailwindcss postcss autoprefixer", {
//       stdio: "inherit",
//     });

//     const tailwindCli = path.join(
//       projectPath,
//       "node_modules",
//       ".bin",
//       process.platform === "win32" ? "tailwindcss.cmd" : "tailwindcss"
//     );

//     // Try running tailwindcss CLI directly
//     try {
//       execSync(`"${tailwindCli}" init -p`, {
//         cwd: projectPath,
//         stdio: "inherit",
//         shell: true,
//       });
//     } catch {
//       // fallback to npm exec
//       execSync("npm exec tailwindcss init -p", {
//         cwd: projectPath,
//         stdio: "inherit",
//       });
//     }

//     tailwindSpinner.succeed("Tailwind CSS installed and configured.");
//   } catch (err) {
//     tailwindSpinner.fail("Tailwind setup failed.");
//     console.error(chalk.red("❌ Tailwind error:"), err.message);
//     process.exit(1);
//   }
// }




  // Step 3: Git Init (if selected)
if (gitInit) {
  const gitSpinner = ora("Initializing Git repository...").start();
  try {
    execSync("git init", { stdio: "inherit" });
    execSync("git add .", { stdio: "inherit" });

    // Set default user info if not set
    execSync('git config user.name "Wizard CLI"', { stdio: "inherit" });
    execSync('git config user.email "wizard@cli.com"', { stdio: "inherit" });

    execSync('git commit -m "Initial commit"', { stdio: "inherit" });

    gitSpinner.succeed("Git repository initialized.");
  } catch (err) {
    gitSpinner.fail("Git initialization failed.");
    console.error(chalk.red(err.message));
  }
}

  // Final message
  console.log(chalk.green("\n✅ Project setup complete!\n"));
  console.log(chalk.cyan(`👉 cd ${projectName}`));
  console.log(chalk.cyan("👉 npm install"));
  console.log(chalk.cyan("👉 npm run dev\n"));
})();
