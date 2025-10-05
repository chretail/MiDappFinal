document.addEventListener('DOMContentLoaded', () => {
    const contractAddress = "0x18D4628dB6C02969622bdaceb2463940D81B332B";
    const contractABI = [{"inputs":[{"internalType":"bytes","name":"encryptedVote","type":"bytes"}],"name":"vote","outputs":[],"stateMutability":"nonpayable","type":"function"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"voter","type":"address"}],"name":"Voted","type":"event"},{"inputs":[],"name":"getResults","outputs":[{"components":[{"internalType":"bytes","name":"ciphertext","type":"bytes"}],"internalType":"struct TFHE.ebool","name":"yesWins","type":"tuple"},{"components":[{"internalType":"bytes","name":"ciphertext","type":"bytes"}],"internalType":"struct TFHE.ebool","name":"noWins","type":"tuple"},{"components":[{"internalType":"bytes","name":"ciphertext","type":"bytes"}],"internalType":"struct TFHE.ebool","name":"isTie","type":"tuple"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"hasVoted","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"}];
    
    const connectButton = document.getElementById('connectButton');
    const walletAddressSpan = document.getElementById('walletAddress');
    const votingSection = document.getElementById('votingSection');
    const voteYesButton = document.getElementById('voteYesButton');
    const voteNoButton = document.getElementById('voteNoButton');
    const resultsButton = document.getElementById('resultsButton');
    const voteResultSpan = document.getElementById('voteResult');

    let provider;
    let signer;
    let contract;
    let fhevm;

    const connectWallet = async () => {
        if (typeof window.ethereum === 'undefined') return alert('Por favor, instala MetaMask.');
        try {
            provider = new ethers.BrowserProvider(window.ethereum);
            signer = await provider.getSigner();
            const userAddress = await signer.getAddress();
            contract = new ethers.Contract(contractAddress, contractABI, signer);
            fhevm = await fhevmjs.create(provider);
            walletAddressSpan.textContent = `${userAddress.substring(0, 6)}...${userAddress.substring(userAddress.length - 4)}`;
            votingSection.classList.remove('hidden');
            connectButton.classList.add('hidden');
        } catch (e) {
            console.error("Error conectando:", e);
        }
    };

    const vote = async (voteValue) => {
        try {
            voteResultSpan.textContent = 'Encriptando y enviando voto...';
            const encryptedVote = await fhevm.encryptBool(voteValue);
            const transaction = await contract.vote(encryptedVote);
            voteResultSpan.textContent = 'Esperando confirmación...';
            await transaction.wait();
            voteResultSpan.textContent = '¡Voto emitido con éxito!';
        } catch (e) {
            console.error("Error al votar:", e);
            voteResultSpan.textContent = 'Error al votar.';
        }
    };

    const getResults = async () => {
         try {
            voteResultSpan.textContent = 'Obteniendo resultados...';
            const encryptedResults = await contract.getResults();
            const yesWins = await fhevm.decrypt(contractAddress, encryptedResults.yesWins);
            const noWins = await fhevm.decrypt(contractAddress, encryptedResults.noWins);
            let resultText = "Es un empate.";
            if (yesWins) resultText = "¡Gana el SÍ!";
            else if (noWins) resultText = "¡Gana el NO!";
            voteResultSpan.textContent = resultText;
        } catch (e) {
            console.error("Error al obtener resultados:", e);
            voteResultSpan.textContent = 'Error al obtener resultados.';
        }
    };

    connectButton.addEventListener('click', connectWallet);
    voteYesButton.addEventListener('click', () => vote(true));
    voteNoButton.addEventListener('click', () => vote(false));
    resultsButton.addEventListener('click', getResults);
});