async function updateUser(data) {
    const oldName = data.old_name;
    const newName = data.new_name;
    const updatedName = await Users.findOneAndUpdate(
        { name: oldName },
        { name: newName }
    );

    if (updatedName) {
        return 'Username updated';
    } else {
        return 'Oops, something went wrong';
    }
}

module.exports = { updateUser };