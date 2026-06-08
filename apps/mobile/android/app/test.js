const wdio = require("webdriverio");

const opts = {
    path: "/wd/hub",
    port: 4723,
    capabilities: {
        platformName: "Android",
        "appium:deviceName": "Android Device",
        "appium:platformVersion": "13", // Example: "12"
        "appium:appPackage": "com.taskweathersyncrde.app",
        "appium:appActivity": "com.taskweathersyncrde.app.MainActivity",
        "appium:automationName": "UiAutomator2"
    }
};


async function main() {
    const driver = await wdio.remote(opts);

    // Example: Click a button with ID "login_button"
    const button = await driver.$("id:login_button");
    await button.click();

    console.log("Test completed!");
    await driver.deleteSession();
}

main();
