const fs = require('fs');
const util = require('util');

const readFile = util.promisify(fs.readFile);
const writeFile = util.promisify(fs.writeFile);

class FeedbackService {
  constructor(datafile) {
    this.datafile = datafile;
  }

  async addEntry(name, title, message) {
    const data = await this.getData();
    data.unshift({ name, title, message });
    await writeFile(
      this.datafile,
      JSON.stringify(data, null, 2)
    );

    return data;
  }

  async getList() {
    return await this.getData();
  }

  async getData() {
    const data = await readFile(this.datafile, 'utf8');
    if (!data) return [];
    return JSON.parse(data);
  }
}

module.exports = FeedbackService;
